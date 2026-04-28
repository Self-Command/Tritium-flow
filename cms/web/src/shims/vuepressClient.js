import { defineComponent, inject, onMounted, ref } from 'vue';

export const clientDataSymbol = Symbol('cms-preview-client-data');

export const ClientOnly = defineComponent({
  name: 'ClientOnly',
  setup(_, { slots }) {
    const mounted = ref(false);

    onMounted(() => {
      mounted.value = true;
    });

    return () => (mounted.value ? slots.default?.() : null);
  },
});

function useClientData() {
  const clientData = inject(clientDataSymbol, null);

  if (!clientData) {
    throw new Error('useClientData() is called without provider.');
  }

  return clientData;
}

export function usePageFrontmatter() {
  return useClientData().pageFrontmatter;
}

export function usePageLang() {
  return useClientData().pageLang;
}

export function useRouteLocale() {
  return useClientData().routeLocale;
}

export function useRoutePath() {
  return useClientData().routePath;
}

export function useRoutes() {
  return useClientData().routes;
}

export function onContentUpdated(callback) {
  onMounted(() => {
    Promise.resolve().then(() => {
      callback();
    });
  });
}

export function withBase(url = '') {
  if (/^(?:[a-z]+:)?\/\//i.test(url)) {
    return url;
  }

  return `${__VUEPRESS_BASE__}${String(url).replace(/^\/+/, '')}`;
}
