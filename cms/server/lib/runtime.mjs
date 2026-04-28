import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDir, '../../..');

const DEFAULT_CONFIG = {
  basePath: '/cms',
  siteBasePath: '/',
  docsRoot: 'docs',
  managedConfigDir: 'docs/.cms/config',
  allowedContentRoots: ['notes', 'preview', 'more'],
  uploadFolderName: '_attachments',
  buildCommand: 'pnpm docs:build',
  afterBuildCommand: '',
};

function normalizeBasePath(input) {
  const value = typeof input === 'string' && input.trim() ? input.trim() : DEFAULT_CONFIG.basePath;
  const normalized = `/${value.replace(/^\/+|\/+$/g, '')}`;
  return normalized === '/' ? DEFAULT_CONFIG.basePath : normalized;
}

function normalizeSiteBasePath(input) {
  if (typeof input !== 'string' || !input.trim()) {
    return '/';
  }

  const normalized = `/${input.replace(/^\/+|\/+$/g, '')}`;
  return normalized === '/' ? '/' : `${normalized}/`;
}

function loadAppConfig() {
  const configPath = path.join(projectRoot, 'plume-cms.config.json');

  if (!fs.existsSync(configPath)) {
    return { ...DEFAULT_CONFIG };
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      basePath: normalizeBasePath(parsed.basePath),
      siteBasePath: normalizeSiteBasePath(parsed.siteBasePath),
      allowedContentRoots: Array.isArray(parsed.allowedContentRoots) && parsed.allowedContentRoots.length > 0
        ? parsed.allowedContentRoots
        : DEFAULT_CONFIG.allowedContentRoots,
    };
  } catch (error) {
    console.warn('[plume-cms] Failed to read plume-cms.config.json, fallback to defaults.', error);
    return { ...DEFAULT_CONFIG };
  }
}

export const appConfig = loadAppConfig();

export const runtime = {
  projectRoot,
  basePath: normalizeBasePath(appConfig.basePath),
  apiBasePath: `${normalizeBasePath(appConfig.basePath)}/api`,
  siteBasePath: normalizeSiteBasePath(appConfig.siteBasePath),
  docsRootAbs: path.resolve(projectRoot, appConfig.docsRoot),
  managedConfigDirAbs: path.resolve(projectRoot, appConfig.managedConfigDir),
  allowedContentRoots: appConfig.allowedContentRoots,
  uploadFolderName: appConfig.uploadFolderName,
  buildCommand: appConfig.buildCommand,
  afterBuildCommand: appConfig.afterBuildCommand,
  port: Number(process.env.PLUME_CMS_PORT || 4100),
};

export function ensureDir(targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });
  return targetDir;
}

export function readJsonFile(filePath, fallback) {
  if (!fs.existsSync(filePath)) {
    return fallback;
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    console.warn(`[plume-cms] Failed to parse JSON file: ${filePath}`, error);
    return fallback;
  }
}

export function writeJsonFile(filePath, value) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  return filePath;
}

export function normalizeRelativePath(input = '') {
  return String(input)
    .replace(/\\/g, '/')
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/{2,}/g, '/');
}

export function assertPathInside(basePath, targetPath) {
  const relative = path.relative(basePath, targetPath);

  if (!relative || relative === '') {
    return;
  }

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error('路径超出允许范围。');
  }
}

export function resolveContentPath(relativePath = '') {
  const normalized = normalizeRelativePath(relativePath);

  if (!normalized) {
    throw new Error('缺少内容目录。');
  }

  const rootSegment = normalized.split('/')[0];
  if (!runtime.allowedContentRoots.includes(rootSegment)) {
    throw new Error(`目录不在允许范围内：${rootSegment}`);
  }

  const absolutePath = path.resolve(runtime.docsRootAbs, normalized);
  assertPathInside(runtime.docsRootAbs, absolutePath);

  return {
    normalized,
    absolutePath,
    rootSegment,
  };
}

export function toDocsRelativePath(absolutePath) {
  const relative = path.relative(runtime.docsRootAbs, absolutePath);
  assertPathInside(runtime.docsRootAbs, absolutePath);
  return normalizeRelativePath(relative);
}

export function toPosixPath(input) {
  return String(input).replace(/\\/g, '/');
}

export function toRouteFromDocsRelative(relativePath) {
  const normalized = normalizeRelativePath(relativePath);

  if (!normalized) {
    return '/';
  }

  if (/\/README\.md$/i.test(normalized)) {
    const dir = normalized.replace(/\/README\.md$/i, '');
    return dir ? `/${toPosixPath(dir)}/` : '/';
  }

  if (/^README\.md$/i.test(normalized)) {
    return '/';
  }

  return `/${toPosixPath(normalized)}`;
}

export function sanitizeFileName(input, extension = '.md') {
  const raw = String(input || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const withoutExtension = raw.replace(/\.(md|markdown)$/i, '').trim();
  const safeName = withoutExtension || 'untitled';

  return safeName.endsWith(extension) ? safeName : `${safeName}${extension}`;
}

export function sanitizeUploadName(input) {
  return String(input || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .trim() || 'file';
}

export function decodeUploadName(input) {
  const raw = String(input || '').trim();
  if (!raw) {
    return 'file';
  }

  try {
    const decoded = Buffer.from(raw, 'latin1').toString('utf8').trim();

    if (!decoded || decoded.includes('\uFFFD')) {
      return raw;
    }

    const rawLooksMojibake = /[\u00C0-\u00FF]{2,}|å|æ|ç|é|Ã|Â/.test(raw);
    const decodedHasCjk = /[\u4e00-\u9fff]/.test(decoded);

    if (rawLooksMojibake || decodedHasCjk) {
      return decoded;
    }
  } catch {
    return raw;
  }

  return raw;
}

export function humanizeName(name) {
  return String(name || '')
    .replace(/\.md$/i, '')
    .replace(/^[0-9]+\s*[._-]\s*/u, '')
    .replace(/^[0-9]+\s+/u, '')
    .trim() || '未命名';
}

export function getCookieValue(cookieHeader, name) {
  if (!cookieHeader) {
    return '';
  }

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const [key, ...rest] = pair.trim().split('=');
    if (key === name) {
      return decodeURIComponent(rest.join('='));
    }
  }

  return '';
}

export function serializeCookie(name, value, options = {}) {
  const cookieParts = [`${name}=${encodeURIComponent(value)}`];

  if (options.maxAge !== undefined) {
    cookieParts.push(`Max-Age=${options.maxAge}`);
  }

  cookieParts.push(`Path=${options.path || '/'}`);
  cookieParts.push('HttpOnly');
  cookieParts.push('SameSite=Lax');

  if (options.secure) {
    cookieParts.push('Secure');
  }

  return cookieParts.join('; ');
}

export function formatDateTime(date = new Date()) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  const hour = `${date.getHours()}`.padStart(2, '0');
  const minute = `${date.getMinutes()}`.padStart(2, '0');
  const second = `${date.getSeconds()}`.padStart(2, '0');

  return `${year}/${month}/${day} ${hour}:${minute}:${second}`;
}
