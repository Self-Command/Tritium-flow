import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  humanizeName,
  normalizeRelativePath,
  readJsonFile,
  resolveContentPath,
  runtime,
  toRouteFromDocsRelative,
  writeJsonFile,
} from './runtime.mjs';

const navbarConfigPath = path.join(runtime.managedConfigDirAbs, 'navbar.json');
const sidebarConfigPath = path.join(runtime.managedConfigDirAbs, 'sidebar.json');

function getDefaultNavbarConfig() {
  return {
    strategy: 'append',
    items: [],
  };
}

function getDefaultSidebarConfig() {
  return {
    strategy: 'merge',
    routes: {},
  };
}

export function readNavbarConfig() {
  return readJsonFile(navbarConfigPath, getDefaultNavbarConfig());
}

export function writeNavbarConfig(payload) {
  const nextValue = {
    strategy: payload?.strategy === 'replace' ? 'replace' : 'append',
    items: Array.isArray(payload?.items) ? payload.items : [],
  };

  writeJsonFile(navbarConfigPath, nextValue);
  return nextValue;
}

export function readSidebarConfig() {
  return readJsonFile(sidebarConfigPath, getDefaultSidebarConfig());
}

export function writeSidebarConfig(payload) {
  const nextValue = {
    strategy: payload?.strategy === 'replace' ? 'replace' : 'merge',
    routes: payload?.routes && typeof payload.routes === 'object' ? payload.routes : {},
  };

  writeJsonFile(sidebarConfigPath, nextValue);
  return nextValue;
}

function listDirectoryItems(relativeDir) {
  const { absolutePath, normalized } = resolveContentPath(relativeDir);

  if (!fs.existsSync(absolutePath)) {
    return [];
  }

  return fs.readdirSync(absolutePath, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.') && entry.name !== runtime.uploadFolderName)
    .sort((left, right) => {
      if (left.isDirectory() !== right.isDirectory()) {
        return left.isDirectory() ? -1 : 1;
      }

      return left.name.localeCompare(right.name, 'zh-CN');
    })
    .map((entry) => ({
      name: entry.name,
      isFile: () => entry.isFile(),
      isDirectory: () => entry.isDirectory(),
      relativePath: normalizeRelativePath(`${normalized}/${entry.name}`),
      absolutePath: path.join(absolutePath, entry.name),
    }));
}

function hasMeaningfulChildren(relativeDir) {
  return listDirectoryItems(relativeDir).some((entry) => {
    if (entry.isFile()) {
      return entry.name.endsWith('.md');
    }

    return hasMeaningfulChildren(entry.relativePath);
  });
}

function resolveSidebarText(filePath, fallbackText) {
  if (!fs.existsSync(filePath)) {
    return fallbackText;
  }

  try {
    const source = fs.readFileSync(filePath, 'utf8');
    const parsed = matter(source);
    return parsed.data.sidebarTitle || parsed.data.title || fallbackText;
  } catch {
    return fallbackText;
  }
}

function buildSidebarItems(relativeDir) {
  const entries = listDirectoryItems(relativeDir);
  const readmeEntry = entries.find((entry) => entry.isFile() && /^README\.md$/i.test(entry.name));
  const markdownFiles = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.md') && !/^README\.md$/i.test(entry.name));
  const directories = entries.filter((entry) => entry.isDirectory());

  const items = [];

  if (readmeEntry) {
    items.push({
      text: resolveSidebarText(readmeEntry.absolutePath, '目录首页'),
      link: toRouteFromDocsRelative(readmeEntry.relativePath),
    });
  }

  for (const directory of directories) {
    const childItems = buildSidebarItems(directory.relativePath);
    const directoryHasReadme = fs.existsSync(path.join(directory.absolutePath, 'README.md'));

    if (childItems.length > 0) {
      items.push({
        text: humanizeName(directory.name),
        collapsed: false,
        items: childItems,
      });
      continue;
    }

    if (directoryHasReadme || hasMeaningfulChildren(directory.relativePath)) {
      items.push({
        text: humanizeName(directory.name),
        link: toRouteFromDocsRelative(`${directory.relativePath}/README.md`),
      });
    }
  }

  for (const file of markdownFiles) {
    items.push({
      text: resolveSidebarText(file.absolutePath, humanizeName(file.name)),
      link: toRouteFromDocsRelative(file.relativePath),
    });
  }

  return items;
}

export function generateSidebarRoute({
  sourceDir,
  routeBase,
  groupText,
  collapsed = false,
  persist = false,
}) {
  const { normalized } = resolveContentPath(sourceDir);
  const nextRouteBase = routeBase || toRouteFromDocsRelative(`${normalized}/README.md`);
  const nextGroupText = groupText || humanizeName(path.basename(normalized));
  const items = buildSidebarItems(normalized);

  const routeItems = [{
    text: nextGroupText,
    collapsed,
    items,
  }];

  if (persist) {
    const currentSidebar = readSidebarConfig();
    currentSidebar.routes[nextRouteBase] = routeItems;
    writeSidebarConfig(currentSidebar);
  }

  return {
    routeBase: nextRouteBase,
    items: routeItems,
  };
}

export function updateSidebarRoute({ routeBase, items }) {
  const currentSidebar = readSidebarConfig();
  currentSidebar.routes[routeBase] = items;
  writeSidebarConfig(currentSidebar);
  return currentSidebar;
}

export function deleteSidebarRoute({ routeBase }) {
  const currentSidebar = readSidebarConfig();
  delete currentSidebar.routes[routeBase];
  writeSidebarConfig(currentSidebar);
  return currentSidebar;
}

export function getAllSidebarRoutes() {
  const config = readSidebarConfig();
  return {
    strategy: config.strategy,
    routes: Object.entries(config.routes).map(([routeBase, items]) => ({
      routeBase,
      items,
    })),
  };
}

export function addNavbarItem({ item, position = -1 }) {
  const currentNavbar = readNavbarConfig();
  if (position >= 0 && position < currentNavbar.items.length) {
    currentNavbar.items.splice(position, 0, item);
  } else {
    currentNavbar.items.push(item);
  }
  writeNavbarConfig(currentNavbar);
  return currentNavbar;
}

export function updateNavbarItem({ index, item }) {
  const currentNavbar = readNavbarConfig();
  if (index >= 0 && index < currentNavbar.items.length) {
    currentNavbar.items[index] = item;
    writeNavbarConfig(currentNavbar);
  }
  return currentNavbar;
}

export function deleteNavbarItem({ index }) {
  const currentNavbar = readNavbarConfig();
  if (index >= 0 && index < currentNavbar.items.length) {
    currentNavbar.items.splice(index, 1);
    writeNavbarConfig(currentNavbar);
  }
  return currentNavbar;
}

export function reorderNavbarItems({ fromIndex, toIndex }) {
  const currentNavbar = readNavbarConfig();
  if (fromIndex >= 0 && fromIndex < currentNavbar.items.length &&
      toIndex >= 0 && toIndex < currentNavbar.items.length) {
    const [item] = currentNavbar.items.splice(fromIndex, 1);
    currentNavbar.items.splice(toIndex, 0, item);
    writeNavbarConfig(currentNavbar);
  }
  return currentNavbar;
}

export function readNavbarRawFile() {
  const navbarPath = path.join(runtime.docsRootAbs, '.vuepress', 'navbar.ts');
  if (!fs.existsSync(navbarPath)) {
    return '';
  }
  return fs.readFileSync(navbarPath, 'utf8');
}

export function writeNavbarRawFile(content) {
  const navbarPath = path.join(runtime.docsRootAbs, '.vuepress', 'navbar.ts');
  fs.writeFileSync(navbarPath, content, 'utf8');
  return content;
}

export function readSidebarRawFile() {
  const sidebarPath = path.join(runtime.docsRootAbs, '.vuepress', 'sidebar.ts');
  if (!fs.existsSync(sidebarPath)) {
    return '';
  }
  return fs.readFileSync(sidebarPath, 'utf8');
}

export function writeSidebarRawFile(content) {
  const sidebarPath = path.join(runtime.docsRootAbs, '.vuepress', 'sidebar.ts');
  fs.writeFileSync(sidebarPath, content, 'utf8');
  return content;
}
