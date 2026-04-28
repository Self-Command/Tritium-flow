import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  decodeUploadName,
  ensureDir,
  formatDateTime,
  humanizeName,
  normalizeRelativePath,
  resolveContentPath,
  runtime,
  sanitizeFileName,
  sanitizeUploadName,
  toDocsRelativePath,
  toRouteFromDocsRelative,
} from './runtime.mjs';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.bmp', '.avif']);

function shouldIgnoreEntry(entryName) {
  return entryName.startsWith('.') || entryName === runtime.uploadFolderName;
}

function ensureUniqueFilePath(targetDir, fileName) {
  const extension = path.extname(fileName);
  const baseName = path.basename(fileName, extension);
  let candidate = fileName;
  let counter = 1;

  while (fs.existsSync(path.join(targetDir, candidate))) {
    candidate = `${baseName}-${counter}${extension}`;
    counter += 1;
  }

  return candidate;
}

function isImageUpload(fileName) {
  const normalizedValue = String(fileName || '').toLowerCase();
  return IMAGE_EXTENSIONS.has(normalizedValue) || IMAGE_EXTENSIONS.has(path.extname(normalizedValue));
}

function buildTimedUploadName(prefix, extension) {
  const date = new Date();
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  const hour = `${date.getHours()}`.padStart(2, '0');
  const minute = `${date.getMinutes()}`.padStart(2, '0');
  const second = `${date.getSeconds()}`.padStart(2, '0');
  const millisecond = `${date.getMilliseconds()}`.padStart(3, '0');
  const randomCode = Math.random().toString(36).slice(2, 8).toLowerCase();

  return `${prefix}-${year}${month}${day}-${hour}${minute}${second}-${millisecond}-${randomCode}${extension}`;
}

function buildTimestampUploadName(extension) {
  return buildTimedUploadName('img', extension);
}

function buildFallbackUploadName(extension) {
  return buildTimedUploadName('file', extension);
}

function getNormalizedUploadExtension(originalName, decodedName) {
  return (
    path.extname(decodedName || '').toLowerCase()
    || path.extname(String(originalName || '')).toLowerCase()
    || ''
  );
}

function sortDirectoryEntries(entries) {
  return entries.sort((left, right) => {
    if (left.isDirectory() !== right.isDirectory()) {
      return left.isDirectory() ? -1 : 1;
    }

    return left.name.localeCompare(right.name, 'zh-CN');
  });
}

function buildDirectoryNode(relativeDir) {
  const { absolutePath, normalized } = resolveContentPath(relativeDir);
  const dirName = path.basename(absolutePath);

  const children = fs.existsSync(absolutePath)
    ? sortDirectoryEntries(
      fs.readdirSync(absolutePath, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !shouldIgnoreEntry(entry.name)),
    ).map((entry) => buildDirectoryNode(normalizeRelativePath(`${normalized}/${entry.name}`)))
    : [];

  return {
    value: normalized,
    label: humanizeName(dirName),
    rawLabel: dirName,
    children,
  };
}

function buildFileTreeNode(relativeDir) {
  const { absolutePath, normalized } = resolveContentPath(relativeDir);
  const dirName = path.basename(absolutePath);

  if (!fs.existsSync(absolutePath)) {
    return {
      type: 'directory',
      path: normalized,
      name: dirName,
      label: humanizeName(dirName),
      children: [],
    };
  }

  const entries = sortDirectoryEntries(
    fs.readdirSync(absolutePath, { withFileTypes: true })
      .filter((entry) => !shouldIgnoreEntry(entry.name))
  );

  const children = entries.map((entry) => {
    const entryPath = normalizeRelativePath(`${normalized}/${entry.name}`);

    if (entry.isDirectory()) {
      return buildFileTreeNode(entryPath);
    }

    if (entry.name.endsWith('.md')) {
      return {
        type: 'file',
        path: entryPath,
        name: entry.name,
        label: entry.name.replace(/\.md$/, ''),
      };
    }

    return null;
  }).filter(Boolean);

  return {
    type: 'directory',
    path: normalized,
    name: dirName,
    label: humanizeName(dirName),
    children,
  };
}

export function getDirectoryTree() {
  return runtime.allowedContentRoots
    .map((root) => buildDirectoryNode(root))
    .filter(Boolean);
}

export function getFileTree() {
  return runtime.allowedContentRoots
    .map((root) => buildFileTreeNode(root))
    .filter(Boolean);
}

export function listArticlesInDirectory(relativeDir) {
  const { absolutePath, normalized } = resolveContentPath(relativeDir);

  if (!fs.existsSync(absolutePath)) {
    return [];
  }

  return sortDirectoryEntries(
    fs.readdirSync(absolutePath, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && !shouldIgnoreEntry(entry.name)),
  ).map((entry) => {
    const docsRelativePath = normalizeRelativePath(`${normalized}/${entry.name}`);
    const source = fs.readFileSync(path.join(absolutePath, entry.name), 'utf8');
    const parsed = matter(source);

    return {
      path: docsRelativePath,
      fileName: entry.name,
      title: parsed.data.title || humanizeName(entry.name),
      route: toRouteFromDocsRelative(docsRelativePath),
      updatedAt: fs.statSync(path.join(absolutePath, entry.name)).mtime.toISOString(),
    };
  });
}

export function loadArticle(relativeFilePath) {
  const normalized = normalizeRelativePath(relativeFilePath);
  if (!normalized.endsWith('.md')) {
    throw new Error('Only Markdown files can be loaded.');
  }

  const directory = path.dirname(normalized);
  const fileName = path.basename(normalized);
  const { absolutePath: directoryPath } = resolveContentPath(directory);
  const absolutePath = path.join(directoryPath, fileName);

  const source = fs.readFileSync(absolutePath, 'utf8');
  const parsed = matter(source);

  return {
    path: normalized,
    fileName,
    directory: normalizeRelativePath(path.dirname(normalized)),
    route: toRouteFromDocsRelative(normalized),
    frontmatter: parsed.data || {},
    content: parsed.content || '',
  };
}

export function saveArticle({
  targetDir,
  fileName,
  title,
  frontmatter,
  content,
}) {
  const { absolutePath, normalized } = resolveContentPath(targetDir);
  ensureDir(absolutePath);

  const safeFileName = sanitizeFileName(fileName || title || 'untitled');
  const docsRelativePath = normalizeRelativePath(`${normalized}/${safeFileName}`);
  const absoluteFilePath = path.join(absolutePath, safeFileName);

  const nextFrontmatter = {
    ...(frontmatter || {}),
    title: title || frontmatter?.title || humanizeName(safeFileName),
  };

  if (!nextFrontmatter.createTime) {
    nextFrontmatter.createTime = formatDateTime();
  }

  const markdown = matter.stringify(content || '', nextFrontmatter);
  fs.writeFileSync(absoluteFilePath, markdown, 'utf8');

  return {
    filePath: docsRelativePath,
    route: toRouteFromDocsRelative(docsRelativePath),
    fileName: safeFileName,
  };
}

export function saveUploadedFiles({ targetDir, articleFileName, files }) {
  const { normalized } = resolveContentPath(targetDir);

  const safeArticleFileName = sanitizeFileName(articleFileName || 'untitled');
  const articleName = safeArticleFileName.replace(/\.md$/i, '') || 'untitled';
  const attachmentRelativeDir = normalizeRelativePath(`${runtime.uploadFolderName}/${normalized}/${articleName}`);
  const attachmentDir = path.join(runtime.docsRootAbs, attachmentRelativeDir);
  ensureDir(attachmentDir);

  return files.map((file) => {
    const decodedOriginalName = sanitizeUploadName(decodeUploadName(file.originalname));
    const normalizedExtension = getNormalizedUploadExtension(file.originalname, decodedOriginalName);
    const decodedBaseName = path.basename(decodedOriginalName, path.extname(decodedOriginalName)).trim();
    const hasUsableBaseName = Boolean(decodedBaseName) && !/^\.[a-z0-9]+$/i.test(decodedOriginalName);
    const generatedFileName = isImageUpload(normalizedExtension)
      ? buildTimestampUploadName(normalizedExtension)
      : hasUsableBaseName
        ? decodedOriginalName
        : buildFallbackUploadName(normalizedExtension);
    const safeUploadName = ensureUniqueFilePath(attachmentDir, sanitizeUploadName(generatedFileName));
    const finalPath = path.join(attachmentDir, safeUploadName);
    fs.writeFileSync(finalPath, file.buffer);

    const docsRelativeFile = toDocsRelativePath(finalPath);
    const docsRelativePosix = docsRelativeFile.replace(/\\/g, '/');
    const editorPreviewPath = `${runtime.basePath}/files/${docsRelativePosix}`;
    const siteBasePrefix = runtime.siteBasePath === '/'
      ? ''
      : runtime.siteBasePath.replace(/\/$/, '');
    const sitePath = `${siteBasePrefix}/${docsRelativePosix}`;

    return {
      name: safeUploadName,
      originalName: decodedOriginalName,
      docsPath: docsRelativeFile,
      markdownPath: sitePath,
      relativeMarkdownPath: `./${path.posix.relative(
        path.posix.dirname(path.posix.join(normalized.replace(/\\/g, '/'), safeArticleFileName)),
        docsRelativePosix,
      )}`,
      storageDir: attachmentRelativeDir,
      publicPath: sitePath,
      previewPath: editorPreviewPath,
    };
  });
}

export function createFolder({ targetDir, folderName }) {
  const { absolutePath, normalized } = resolveContentPath(targetDir);
  const safeFolderName = sanitizeFileName(folderName);
  const newFolderPath = path.join(absolutePath, safeFolderName);

  if (fs.existsSync(newFolderPath)) {
    throw new Error(`文件夹 "${safeFolderName}" 已存在。`);
  }

  ensureDir(newFolderPath);

  return {
    path: normalizeRelativePath(`${normalized}/${safeFolderName}`),
    name: safeFolderName,
  };
}

export function deleteFile({ filePath }) {
  const normalized = normalizeRelativePath(filePath);
  const { absolutePath } = resolveContentPath(path.dirname(normalized));
  const fileName = path.basename(normalized);
  const fullPath = path.join(absolutePath, fileName);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`文件不存在: ${filePath}`);
  }

  if (fs.statSync(fullPath).isDirectory()) {
    throw new Error('请使用删除文件夹功能删除目录。');
  }

  fs.unlinkSync(fullPath);

  return { path: normalized };
}

export function deleteFolder({ folderPath }) {
  const { absolutePath, normalized } = resolveContentPath(folderPath);

  if (!fs.existsSync(absolutePath)) {
    throw new Error(`文件夹不存在: ${folderPath}`);
  }

  if (!fs.statSync(absolutePath).isDirectory()) {
    throw new Error('请使用删除文件功能删除文件。');
  }

  fs.rmSync(absolutePath, { recursive: true, force: true });

  return { path: normalized };
}

export function renameFile({ oldPath, newName }) {
  const normalized = normalizeRelativePath(oldPath);
  const directory = path.dirname(normalized);
  const { absolutePath: dirPath } = resolveContentPath(directory);
  const oldFileName = path.basename(normalized);
  const safeNewName = sanitizeFileName(newName);
  const oldFullPath = path.join(dirPath, oldFileName);
  const newFullPath = path.join(dirPath, safeNewName);

  if (!fs.existsSync(oldFullPath)) {
    throw new Error(`文件不存在: ${oldPath}`);
  }

  if (fs.existsSync(newFullPath)) {
    throw new Error(`目标文件名已存在: ${newName}`);
  }

  fs.renameSync(oldFullPath, newFullPath);

  return {
    oldPath: normalized,
    newPath: normalizeRelativePath(`${directory}/${safeNewName}`),
    newName: safeNewName,
  };
}

export function moveFile({ sourcePath, targetDir }) {
  const sourceNormalized = normalizeRelativePath(sourcePath);
  const sourceDir = path.dirname(sourceNormalized);
  const fileName = path.basename(sourceNormalized);
  const { absolutePath: sourceDirPath } = resolveContentPath(sourceDir);
  const { absolutePath: targetDirPath, normalized: targetNormalized } = resolveContentPath(targetDir);
  const sourceFullPath = path.join(sourceDirPath, fileName);
  const targetFullPath = path.join(targetDirPath, fileName);

  if (!fs.existsSync(sourceFullPath)) {
    throw new Error(`源文件不存在: ${sourcePath}`);
  }

  if (fs.existsSync(targetFullPath)) {
    throw new Error(`目标位置已存在同名文件: ${fileName}`);
  }

  ensureDir(targetDirPath);
  fs.renameSync(sourceFullPath, targetFullPath);

  return {
    oldPath: sourceNormalized,
    newPath: normalizeRelativePath(`${targetNormalized}/${fileName}`),
  };
}

export function createFile({ targetDir, fileName, title, content }) {
  const { absolutePath, normalized } = resolveContentPath(targetDir);
  ensureDir(absolutePath);

  const safeFileName = sanitizeFileName(fileName || `${title || 'untitled'}.md`);
  if (!safeFileName.endsWith('.md')) {
    throw new Error('只能创建 .md 文件。');
  }

  const docsRelativePath = normalizeRelativePath(`${normalized}/${safeFileName}`);
  const absoluteFilePath = path.join(absolutePath, safeFileName);

  if (fs.existsSync(absoluteFilePath)) {
    throw new Error(`文件已存在: ${safeFileName}`);
  }

  const frontmatter = {
    title: title || humanizeName(safeFileName),
    createTime: formatDateTime(),
  };

  const markdown = matter.stringify(content || '', frontmatter);
  fs.writeFileSync(absoluteFilePath, markdown, 'utf8');

  return {
    filePath: docsRelativePath,
    route: toRouteFromDocsRelative(docsRelativePath),
    fileName: safeFileName,
  };
}
