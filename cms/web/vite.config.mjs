import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function normalizeSiteBasePath(input) {
  if (typeof input !== 'string' || !input.trim()) {
    return '/';
  }

  const normalized = `/${input.replace(/^\/+|\/+$/g, '')}`;
  return normalized === '/' ? '/' : `${normalized}/`;
}

function readCmsConfig() {
  const configPath = path.resolve(currentDir, '../../plume-cms.config.json');

  if (!fs.existsSync(configPath)) {
    return {};
  }

  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch {
    return {};
  }
}

function hasPackage(name) {
  try {
    require.resolve(`${name}/package.json`);
    return true;
  } catch {
    return false;
  }
}

const cmsConfig = readCmsConfig();
const siteBasePath = normalizeSiteBasePath(cmsConfig.siteBasePath);
const hopeConfigPath = path.resolve(currentDir, '../../docs/.vuepress/.temp/sass-palette/hope-config.scss').replace(/\\/g, '/');

export default defineConfig({
  root: currentDir,
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      '@internal': path.resolve(currentDir, '../../docs/.vuepress/.temp/internal'),
      'vuepress/client': path.resolve(currentDir, './src/shims/vuepressClient.js'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "${hopeConfigPath}" as hope-config;`,
      },
    },
  },
  define: {
    __VUEPRESS_DEV__: JSON.stringify(false),
    __VUEPRESS_SSR__: JSON.stringify(false),
    __VUEPRESS_BASE__: JSON.stringify(siteBasePath),
    VUE_PLAYGROUND_MONACO: JSON.stringify(false),
    __MD_POWER_INJECT_OPTIONS__: JSON.stringify({
      pdf: true,
      plot: {},
    }),
    __MD_POWER_DASHJS_INSTALLED__: JSON.stringify(hasPackage('dashjs')),
    __MD_POWER_HLSJS_INSTALLED__: JSON.stringify(hasPackage('hls.js')),
    __MD_POWER_MPEGTSJS_INSTALLED__: JSON.stringify(hasPackage('mpegts.js')),
  },
  server: {
    port: 5173,
    proxy: {
      '/cms/api': {
        target: 'http://localhost:4100',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: path.resolve(currentDir, '../dist'),
    emptyOutDir: true,
  },
});
