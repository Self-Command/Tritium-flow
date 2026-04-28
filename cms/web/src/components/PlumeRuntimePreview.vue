<script setup>
import { compile } from '@vue/compiler-dom';
import { ClientOnly, clientDataSymbol } from 'vuepress/client';
import * as VueRuntime from 'vue';
import { computed, defineComponent, markRaw, provide, shallowRef, watch } from 'vue';
import { plumePreviewComponents } from './plumePreviewComponents.js';

const props = defineProps({
  html: {
    type: String,
    default: '',
  },
  srcdoc: {
    type: String,
    default: '',
  },
  frontmatter: {
    type: Object,
    default: () => ({}),
  },
  lang: {
    type: String,
    default: 'zh-CN',
  },
});

const renderError = shallowRef('');
const runtimeFailed = shallowRef(false);
const previewComponent = shallowRef(null);

const pageFrontmatter = computed(() => props.frontmatter || {});
const pageData = computed(() => ({
  path: '/__cms_preview__/',
  lang: props.lang,
  frontmatter: pageFrontmatter.value,
}));
const pageHead = shallowRef([]);
const pageHeadTitle = computed(() => String(pageFrontmatter.value.title || ''));
const pageLang = computed(() => props.lang || 'zh-CN');
const pageLayout = computed(() => 'Layout');
const routeLocale = computed(() => '/');
const routePath = computed(() => '/__cms_preview__/');
const layouts = shallowRef({});
const pageComponent = shallowRef(null);
const redirects = shallowRef([]);
const routes = shallowRef([]);
const siteData = computed(() => ({
  base: __VUEPRESS_BASE__,
  lang: props.lang || 'zh-CN',
  title: '',
  description: '',
  head: [],
  locales: {
    '/': {
      lang: props.lang || 'zh-CN',
    },
  },
}));
const siteLocaleData = computed(() => siteData.value.locales['/']);

provide(clientDataSymbol, {
  layouts,
  pageComponent,
  pageData,
  pageFrontmatter,
  pageHead,
  pageHeadTitle,
  pageLang,
  pageLayout,
  redirects,
  routeLocale,
  routePath,
  routes,
  siteData,
  siteLocaleData,
});

const wrappedTemplate = computed(() => {
  return `<div class="preview-runtime-host" data-theme="light"><div class="vp-doc plume-content">${props.html || ''}</div></div>`;
});

watch(
  wrappedTemplate,
  (nextTemplate) => {
    renderError.value = '';
    runtimeFailed.value = false;

    try {
      const compiledRender = new Function('Vue', compile(nextTemplate, { mode: 'function' }).code)(VueRuntime);

      previewComponent.value = markRaw(defineComponent({
        name: 'PlumeRuntimePreviewContent',
        components: {
          ClientOnly,
          ...plumePreviewComponents,
        },
        render: compiledRender,
        errorCaptured(error) {
          renderError.value = error?.message || String(error);
          runtimeFailed.value = true;
          return false;
        },
      }));
    } catch (error) {
      renderError.value = error?.message || String(error);
      runtimeFailed.value = true;
      previewComponent.value = null;
    }
  },
  { immediate: true },
);

function handlePreviewClick(event) {
  const anchor = event.target?.closest?.('a');

  if (!anchor || runtimeFailed.value) {
    return;
  }

  const href = anchor.getAttribute('href') || '';
  if (!href || href.startsWith('#') || href.startsWith('javascript:')) {
    return;
  }

  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }

  event.preventDefault();
  window.open(anchor.href, anchor.target || '_blank', 'noopener,noreferrer');
}
</script>

<template>
  <div class="preview-runtime" @click.capture="handlePreviewClick">
    <component :is="previewComponent" v-if="previewComponent && !runtimeFailed" />
    <iframe
      v-else-if="srcdoc"
      :srcdoc="srcdoc"
      class="preview-runtime-iframe"
      title="Plume 预览回退"
    />
    <p v-if="renderError" class="preview-runtime-error">
      {{ renderError }}
    </p>
  </div>
</template>

<style scoped>
.preview-runtime {
  color: var(--vp-c-text-1, #24292f);
  min-height: 100%;
}

.preview-runtime-iframe {
  width: 100%;
  min-height: 100%;
  border: none;
  background: #ffffff;
}

.preview-runtime-error {
  margin: 12px 0 0;
  color: #cf222e;
  font-size: 13px;
}
</style>
