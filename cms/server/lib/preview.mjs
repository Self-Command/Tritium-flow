import fs from 'node:fs';
import path from 'node:path';
import { createBuildApp, createPage } from '@vuepress/core';
import {
  loadUserConfig,
  resolveAppConfig,
  resolveCliAppConfig,
  resolveUserConfigConventionalPath,
  transformUserConfigToPlugin,
} from '@vuepress/cli';
import { assertPathInside, normalizeRelativePath, runtime, toRouteFromDocsRelative } from './runtime.mjs';

let rendererPromise = null;
let previewCssLinksCache = '';

async function createPreviewRenderer() {
  const cliAppConfig = resolveCliAppConfig('docs', {}, runtime.projectRoot);
  const userConfigPath = resolveUserConfigConventionalPath(cliAppConfig.source, runtime.projectRoot);
  const { userConfig } = await loadUserConfig(userConfigPath);
  const appConfig = resolveAppConfig({
    defaultAppConfig: {},
    cliAppConfig,
    userConfig,
  });

  if (!appConfig) {
    throw new Error('\u65e0\u6cd5\u52a0\u8f7d VuePress \u914d\u7f6e\uff0cPlume \u9884\u89c8\u521d\u59cb\u5316\u5931\u8d25\u3002');
  }

  const app = createBuildApp(appConfig);
  app.use(transformUserConfigToPlugin(userConfig, cliAppConfig.source, runtime.projectRoot));
  await app.init();

  return {
    async render({
      content = '',
      frontmatter = {},
      filePathRelative = 'preview/cms-preview.md',
    }) {
      const normalizedFilePathRelative = normalizeRelativePath(filePathRelative || 'preview/cms-preview.md');
      const absoluteFilePath = path.resolve(runtime.docsRootAbs, normalizedFilePathRelative);

      assertPathInside(runtime.docsRootAbs, absoluteFilePath);

      const page = await createPage(app, {
        content: buildMarkdownSource(content, frontmatter),
        filePath: absoluteFilePath,
        path: '/__cms_preview__/',
      });
      const html = buildPreviewHtml({
        content,
        title: page.title || frontmatter.title || '',
        contentRendered: page.contentRendered,
        filePathRelative: normalizedFilePathRelative,
        renderMarkdown: app.markdown.render.bind(app.markdown),
      });

      return {
        html,
        title: page.title || frontmatter.title || '',
        headers: Array.isArray(page.headers) ? page.headers : [],
        srcdoc: buildPreviewDocument({
          title: page.title || frontmatter.title || 'Plume 实时预览',
          contentRendered: html,
        }),
      };
    },
  };
}

function buildMarkdownSource(content, frontmatter) {
  const frontmatterBlock = Object.entries(frontmatter || {})
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join('\n');

  return `---\n${frontmatterBlock}\n---\n\n${content || ''}`;
}

function buildPreviewHtml({ content, title, contentRendered, filePathRelative, renderMarkdown }) {
  const normalizedFilePathRelative = normalizeRelativePath(filePathRelative || 'preview/cms-preview.md');
  const currentDir = path.posix.dirname(normalizedFilePathRelative);
  const normalizedCurrentDir = currentDir === '.' ? '' : currentDir;
  const titleHeading = title
    ? `<header class="cms-preview-title"><p>页面标题</p><div class="cms-preview-title-text">${escapeHtml(title)}</div></header>`
    : '';
  const preservedLeadingHeading = buildPreservedLeadingHeading({
    content,
    contentRendered,
    currentDir: normalizedCurrentDir,
    renderMarkdown,
  });
  const rewrittenHtml = rewritePreviewAssetUrls(contentRendered || '', normalizedCurrentDir);

  return `${titleHeading}${preservedLeadingHeading}${rewrittenHtml}`;
}

function buildPreservedLeadingHeading({ content, contentRendered, currentDir, renderMarkdown }) {
  const leadingHeading = extractLeadingMarkdownHeading(content);
  if (!leadingHeading || typeof renderMarkdown !== 'function') {
    return '';
  }

  // VuePress may lift the first H1 into page.title and drop it from contentRendered.
  // Re-rendering that isolated heading keeps inline markdown and custom attrs intact.
  const renderedHeading = String(renderMarkdown(leadingHeading.markdown) || '').trim();
  if (!renderedHeading) {
    return '';
  }

  if (startsWithRenderedHeading(contentRendered, renderedHeading)) {
    return '';
  }

  return addPreviewHeadingClass(rewritePreviewAssetUrls(renderedHeading, currentDir));
}

function extractLeadingMarkdownHeading(content = '') {
  const source = String(content || '').replace(/^\uFEFF/, '');
  const lines = source.split(/\r?\n/);
  let index = 0;

  while (index < lines.length && !lines[index].trim()) {
    index += 1;
  }

  if (index >= lines.length) {
    return null;
  }

  if (/^ {0,3}#\s+.+$/.test(lines[index])) {
    return {
      markdown: lines[index],
    };
  }

  if (index + 1 < lines.length) {
    const headingText = lines[index].trim();
    const underline = lines[index + 1].trim();
    if (headingText && /^=+$/.test(underline)) {
      return {
        markdown: `${lines[index]}\n${lines[index + 1]}`,
      };
    }
  }

  return null;
}

function startsWithRenderedHeading(contentRendered = '', renderedHeading = '') {
  return trimLeadingMarkup(contentRendered).startsWith(trimLeadingMarkup(renderedHeading));
}

function trimLeadingMarkup(value = '') {
  let normalized = String(value || '');

  while (true) {
    const nextValue = normalized
      .replace(/^\s+/, '')
      .replace(/^<!--[\s\S]*?-->\s*/, '');

    if (nextValue === normalized) {
      return normalized;
    }

    normalized = nextValue;
  }
}

function addPreviewHeadingClass(html = '') {
  return String(html || '').replace(/<h1\b([^>]*)>/i, (match, attributes) => {
    const classMatch = attributes.match(/\bclass=(["'])(.*?)\1/i);

    if (!classMatch) {
      return `<h1 class="cms-preview-generated-h1"${attributes}>`;
    }

    const quote = classMatch[1];
    const classNames = classMatch[2].split(/\s+/).filter(Boolean);

    if (!classNames.includes('cms-preview-generated-h1')) {
      classNames.push('cms-preview-generated-h1');
    }

    const nextAttributes = attributes.replace(classMatch[0], `class=${quote}${classNames.join(' ')}${quote}`);
    return `<h1${nextAttributes}>`;
  });
}

function rewritePreviewAssetUrls(html, currentDir) {
  return String(html || '').replace(/(\b(?:src|href)=)(["'])(.*?)\2/g, (match, prefix, quote, rawUrl) => {
    const nextUrl = resolvePreviewAssetUrl(rawUrl, currentDir);
    return `${prefix}${quote}${nextUrl}${quote}`;
  });
}

function resolvePreviewAssetUrl(rawUrl, currentDir) {
  const url = String(rawUrl || '').trim();
  if (!url) {
    return url;
  }

  if (
    url.startsWith('#')
    || url.startsWith('http://')
    || url.startsWith('https://')
    || url.startsWith('//')
    || url.startsWith('mailto:')
    || url.startsWith('tel:')
    || url.startsWith('data:')
    || url.startsWith('javascript:')
  ) {
    return url;
  }

  if (url.startsWith('@source/')) {
    return toPreviewResolvedUrl(url.slice('@source/'.length));
  }

  if (url.startsWith(`/${runtime.uploadFolderName}/`)) {
    return toPreviewFileUrl(url.slice(1));
  }

  if (url.startsWith('/')) {
    return encodePreviewUrl(url);
  }

  const resolvedPath = normalizeRelativePath(path.posix.join(currentDir || '', url));

  if (!resolvedPath) {
    return url;
  }

  return toPreviewResolvedUrl(resolvedPath);
}

function toPreviewResolvedUrl(resolvedPath) {
  if (resolvedPath.endsWith('.md')) {
    return encodePreviewUrl(toRouteFromDocsRelative(resolvedPath));
  }

  return toPreviewFileUrl(resolvedPath);
}

function toPreviewFileUrl(relativePath) {
  return `${runtime.basePath}/files/${encodePathSegments(relativePath)}`;
}

function encodePreviewUrl(url) {
  if (!url.startsWith('/')) {
    return encodePathSegments(url);
  }

  return `/${encodePathSegments(url.slice(1))}`;
}

function encodePathSegments(value) {
  return String(value || '')
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function getPreviewCssLinks() {
  if (previewCssLinksCache) {
    return previewCssLinksCache;
  }

  const assetsDir = path.join(runtime.projectRoot, 'docs/.vuepress/dist/assets');

  if (!fs.existsSync(assetsDir)) {
    previewCssLinksCache = '';
    return previewCssLinksCache;
  }

  const cssFiles = fs.readdirSync(assetsDir)
    .filter((fileName) => fileName.endsWith('.css'))
    .sort();

  previewCssLinksCache = cssFiles
    .map((fileName) => `<link rel="stylesheet" href="/assets/${fileName}">`)
    .join('\n');

  return previewCssLinksCache;
}

function buildPreviewDocument({ title, contentRendered }) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    ${getPreviewCssLinks()}
    <style>
      html, body {
        margin: 0;
        padding: 0;
        background: #fff;
      }
      body {
        color: var(--vp-c-text-1, #24292f);
      }
      .vp-doc-container {
        width: 100%;
        padding: 48px 32px 80px;
        box-sizing: border-box;
      }
      .container {
        width: 100%;
        margin: 0 auto;
      }
      .content {
        position: relative;
        width: 100%;
        margin: 0 auto;
      }
      .content-container {
        max-width: 788px;
        margin: 0 auto;
      }
      .main {
        width: 100%;
      }
      .cms-preview-title {
        max-width: 788px;
        margin: 0 auto 24px;
      }
      .cms-preview-title p {
        margin: 0 0 6px;
        color: var(--vp-c-text-3, #8a97a8);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .cms-preview-title-text {
        color: var(--vp-c-text-1, #24292f);
        font-size: clamp(28px, 3vw, 40px);
        font-weight: 800;
        line-height: 1.1;
      }
      .cms-preview-generated-h1 {
        margin: 0;
      }
    </style>
  </head>
  <body data-theme="light">
    <div class="vp-doc-container">
      <div class="container">
        <div class="content">
          <div class="content-container">
            <main class="main">
              <div class="vp-doc plume-content" vp-content>
                ${contentRendered}
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  </body>
</html>`;
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function getPreviewRenderer() {
  if (!rendererPromise) {
    rendererPromise = createPreviewRenderer();
  }

  return rendererPromise;
}

export async function renderPlumePreview(payload) {
  const renderer = await getPreviewRenderer();
  return renderer.render(payload || {});
}
