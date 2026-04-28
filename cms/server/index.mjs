import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { clearSessionCookie, createSessionCookie, getSessionUser, requireAuth, verifyCredentials } from './lib/auth.mjs';
import {
  listArticlesInDirectory,
  loadArticle,
  getDirectoryTree,
  getFileTree,
  saveArticle,
  saveUploadedFiles,
  createFolder,
  createFile,
  deleteFile,
  deleteFolder,
  renameFile,
  moveFile,
} from './lib/content.mjs';
import {
  generateSidebarRoute,
  readNavbarConfig,
  writeNavbarConfig,
  readSidebarConfig,
  writeSidebarConfig,
  updateSidebarRoute,
  deleteSidebarRoute,
  getAllSidebarRoutes,
  addNavbarItem,
  updateNavbarItem,
  deleteNavbarItem,
  reorderNavbarItems,
  readNavbarRawFile,
  writeNavbarRawFile,
  readSidebarRawFile,
  writeSidebarRawFile,
} from './lib/config-store.mjs';
import { renderPlumePreview } from './lib/preview.mjs';
import { runtime } from './lib/runtime.mjs';

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 30 * 1024 * 1024,
    files: 10,
  },
});

const clientDistDir = path.join(runtime.projectRoot, 'cms/dist');
const siteDistDir = path.join(runtime.projectRoot, 'docs/.vuepress/dist');
const siteAssetsDir = path.join(siteDistDir, 'assets');
const sitePublicDir = path.join(runtime.projectRoot, 'docs/.vuepress/public');

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

function ok(response, data = {}, status = 200) {
  response.status(status).json({ ok: true, ...data });
}

function fail(response, error, status = 500) {
  response.status(status).json({
    ok: false,
    message: error?.message || String(error),
  });
}

function asyncHandler(handler) {
  return async (request, response) => {
    try {
      await handler(request, response);
    } catch (error) {
      fail(response, error, error.status || 400);
    }
  };
}

app.get(`${runtime.apiBasePath}/bootstrap`, (request, response) => {
  ok(response, {
    authenticated: Boolean(getSessionUser(request)),
    basePath: runtime.basePath,
    apiBasePath: runtime.apiBasePath,
    directoryTree: getDirectoryTree(),
  });
});

app.post(`${runtime.apiBasePath}/auth/login`, asyncHandler(async (request, response) => {
  const { username, password } = request.body || {};

  if (!verifyCredentials(username, password)) {
    const error = new Error('用户名或密码错误。');
    error.status = 401;
    throw error;
  }

  response.setHeader('Set-Cookie', createSessionCookie(username));
  ok(response, { user: { username } });
}));

app.post(`${runtime.apiBasePath}/auth/logout`, (request, response) => {
  response.setHeader('Set-Cookie', clearSessionCookie());
  ok(response);
});

app.get(`${runtime.apiBasePath}/content/tree`, requireAuth, (request, response) => {
  ok(response, { directoryTree: getDirectoryTree() });
});

app.get(`${runtime.apiBasePath}/content/file-tree`, requireAuth, (request, response) => {
  ok(response, { fileTree: getFileTree() });
});

app.get(`${runtime.apiBasePath}/content/articles`, requireAuth, asyncHandler(async (request, response) => {
  const directory = String(request.query.dir || '');
  ok(response, { items: listArticlesInDirectory(directory) });
}));

app.get(`${runtime.apiBasePath}/content/article`, requireAuth, asyncHandler(async (request, response) => {
  const articlePath = String(request.query.path || '');
  ok(response, { article: loadArticle(articlePath) });
}));

app.post(`${runtime.apiBasePath}/content/publish`, requireAuth, asyncHandler(async (request, response) => {
  const payload = request.body || {};
  const article = saveArticle(payload);

  let sidebar = null;
  if (payload.sidebar?.sourceDir) {
    sidebar = generateSidebarRoute({
      sourceDir: payload.sidebar.sourceDir,
      routeBase: payload.sidebar.routeBase,
      groupText: payload.sidebar.groupText,
      collapsed: payload.sidebar.collapsed,
      persist: true,
    });
  }

  ok(response, { article, sidebar });
}));

app.post(`${runtime.apiBasePath}/content/upload`, requireAuth, upload.array('files', 10), asyncHandler(async (request, response) => {
  const files = Array.isArray(request.files) ? request.files : [];
  const { targetDir, articleFileName } = request.body || {};

  if (files.length === 0) {
    throw new Error('没有收到上传文件。');
  }

  const uploaded = saveUploadedFiles({ targetDir, articleFileName, files });
  ok(response, { files: uploaded });
}));

app.post(`${runtime.apiBasePath}/preview/render`, requireAuth, asyncHandler(async (request, response) => {
  const preview = await renderPlumePreview(request.body || {});
  ok(response, { preview });
}));

app.post(`${runtime.apiBasePath}/content/create-folder`, requireAuth, asyncHandler(async (request, response) => {
  const { targetDir, folderName } = request.body || {};
  const result = createFolder({ targetDir, folderName });
  ok(response, { folder: result });
}));

app.post(`${runtime.apiBasePath}/content/delete-file`, requireAuth, asyncHandler(async (request, response) => {
  const { filePath } = request.body || {};
  const result = deleteFile({ filePath });
  ok(response, { deleted: result });
}));

app.post(`${runtime.apiBasePath}/content/delete-folder`, requireAuth, asyncHandler(async (request, response) => {
  const { folderPath } = request.body || {};
  const result = deleteFolder({ folderPath });
  ok(response, { deleted: result });
}));

app.post(`${runtime.apiBasePath}/content/rename-file`, requireAuth, asyncHandler(async (request, response) => {
  const { oldPath, newName } = request.body || {};
  const result = renameFile({ oldPath, newName });
  ok(response, { renamed: result });
}));

app.post(`${runtime.apiBasePath}/content/move-file`, requireAuth, asyncHandler(async (request, response) => {
  const { sourcePath, targetDir } = request.body || {};
  const result = moveFile({ sourcePath, targetDir });
  ok(response, { moved: result });
}));

app.get(`${runtime.apiBasePath}/config/navbar/raw`, requireAuth, asyncHandler(async (request, response) => {
  console.log('[DEBUG] GET /config/navbar/raw called');
  const content = readNavbarRawFile();
  console.log('[DEBUG] Content length:', content.length);
  ok(response, { content });
}));

app.post(`${runtime.apiBasePath}/config/navbar/raw`, requireAuth, asyncHandler(async (request, response) => {
  console.log('[DEBUG] POST /config/navbar/raw called');
  const { content } = request.body || {};
  writeNavbarRawFile(content || '');
  ok(response, { content });
}));

app.get(`${runtime.apiBasePath}/config/navbar`, requireAuth, asyncHandler(async (request, response) => {
  const config = readNavbarConfig();
  ok(response, { config });
}));

app.post(`${runtime.apiBasePath}/config/navbar`, requireAuth, asyncHandler(async (request, response) => {
  const config = writeNavbarConfig(request.body);
  ok(response, { config });
}));

app.post(`${runtime.apiBasePath}/config/navbar/add`, requireAuth, asyncHandler(async (request, response) => {
  const { item, position } = request.body || {};
  const config = addNavbarItem({ item, position });
  ok(response, { config });
}));

app.post(`${runtime.apiBasePath}/config/navbar/update`, requireAuth, asyncHandler(async (request, response) => {
  const { index, item } = request.body || {};
  const config = updateNavbarItem({ index, item });
  ok(response, { config });
}));

app.post(`${runtime.apiBasePath}/config/navbar/delete`, requireAuth, asyncHandler(async (request, response) => {
  const { index } = request.body || {};
  const config = deleteNavbarItem({ index });
  ok(response, { config });
}));

app.post(`${runtime.apiBasePath}/config/navbar/reorder`, requireAuth, asyncHandler(async (request, response) => {
  const { fromIndex, toIndex } = request.body || {};
  const config = reorderNavbarItems({ fromIndex, toIndex });
  ok(response, { config });
}));

app.get(`${runtime.apiBasePath}/config/sidebar/raw`, requireAuth, asyncHandler(async (request, response) => {
  const content = readSidebarRawFile();
  ok(response, { content });
}));

app.post(`${runtime.apiBasePath}/config/sidebar/raw`, requireAuth, asyncHandler(async (request, response) => {
  const { content } = request.body || {};
  writeSidebarRawFile(content || '');
  ok(response, { content });
}));

app.get(`${runtime.apiBasePath}/config/sidebar`, requireAuth, asyncHandler(async (request, response) => {
  const config = readSidebarConfig();
  ok(response, { config });
}));

app.get(`${runtime.apiBasePath}/config/sidebar/routes`, requireAuth, asyncHandler(async (request, response) => {
  const routes = getAllSidebarRoutes();
  ok(response, routes);
}));

app.post(`${runtime.apiBasePath}/config/sidebar`, requireAuth, asyncHandler(async (request, response) => {
  const config = writeSidebarConfig(request.body);
  ok(response, { config });
}));

app.post(`${runtime.apiBasePath}/config/sidebar/update-route`, requireAuth, asyncHandler(async (request, response) => {
  const { routeBase, items } = request.body || {};
  const config = updateSidebarRoute({ routeBase, items });
  ok(response, { config });
}));

app.post(`${runtime.apiBasePath}/config/sidebar/delete-route`, requireAuth, asyncHandler(async (request, response) => {
  const { routeBase } = request.body || {};
  const config = deleteSidebarRoute({ routeBase });
  ok(response, { config });
}));

app.post(`${runtime.apiBasePath}/content/create-file`, requireAuth, asyncHandler(async (request, response) => {
  const { targetDir, fileName, title, content } = request.body || {};
  const result = createFile({ targetDir, fileName, title, content });
  ok(response, { file: result });
}));

app.post(`${runtime.apiBasePath}/content/create-folder`, requireAuth, asyncHandler(async (request, response) => {
  const { targetDir, folderName } = request.body || {};
  const result = createFolder({ targetDir, folderName });
  ok(response, { folder: result });
}));

app.post(`${runtime.apiBasePath}/content/delete-file`, requireAuth, asyncHandler(async (request, response) => {
  const { filePath } = request.body || {};
  const result = deleteFile({ filePath });
  ok(response, { deleted: result });
}));

app.post(`${runtime.apiBasePath}/content/delete-folder`, requireAuth, asyncHandler(async (request, response) => {
  const { folderPath } = request.body || {};
  const result = deleteFolder({ folderPath });
  ok(response, { deleted: result });
}));

if (fs.existsSync(clientDistDir)) {
  app.use(runtime.basePath, express.static(clientDistDir, {
    index: false,
    redirect: false,
  }));
}

if (fs.existsSync(siteAssetsDir)) {
  app.use('/assets', express.static(siteAssetsDir, {
    index: false,
    redirect: false,
  }));
}

if (fs.existsSync(sitePublicDir)) {
  app.use(express.static(sitePublicDir, {
    index: false,
    redirect: false,
  }));
}

app.use(`${runtime.basePath}/files`, express.static(runtime.docsRootAbs, {
  index: false,
  redirect: false,
}));

function serveCmsIndex(request, response) {
  if (!fs.existsSync(path.join(clientDistDir, 'index.html'))) {
    response.status(503).send('CMS 前端尚未构建，请先运行 pnpm cms:build。');
    return;
  }

  response.sendFile(path.join(clientDistDir, 'index.html'));
}

app.get(runtime.basePath, serveCmsIndex);
app.get(`${runtime.basePath}/`, serveCmsIndex);

app.listen(runtime.port, () => {
  console.log(`[plume-cms] server ready at http://localhost:${runtime.port}${runtime.basePath}/`);
  console.log(`[DEBUG] runtime.apiBasePath = "${runtime.apiBasePath}"`);
  console.log(`[DEBUG] Registered routes:`);
  console.log(`  POST ${runtime.apiBasePath}/content/create-file`);
  console.log(`  POST ${runtime.apiBasePath}/content/create-folder`);
  console.log(`  POST ${runtime.apiBasePath}/content/delete-file`);
  console.log(`  POST ${runtime.apiBasePath}/content/delete-folder`);
  console.log(`  GET ${runtime.apiBasePath}/config/navbar/raw`);
  console.log(`  POST ${runtime.apiBasePath}/config/navbar/raw`);
  console.log(`  GET ${runtime.apiBasePath}/config/sidebar/raw`);
  console.log(`  POST ${runtime.apiBasePath}/config/sidebar/raw`);
});
