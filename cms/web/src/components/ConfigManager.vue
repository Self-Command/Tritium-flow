<script setup>
import { IconNav, IconMenu, IconSave, IconRefresh } from '@arco-design/web-vue/es/icon';
import { reactive, ref, onMounted } from 'vue';

const API_BASE = import.meta.env.DEV ? '/cms/api' : 'api';

const state = reactive({
  activeTab: 'navbar',
  navbarCode: '',
  sidebarCode: '',
  loading: false,
  saving: false,
  notice: { type: '', message: '' },
});

const tabs = [
  { key: 'navbar', label: 'navbar.ts', icon: IconNav },
  { key: 'sidebar', label: 'sidebar.ts', icon: IconMenu },
];

async function request(endpoint, options = {}) {
  const init = {
    method: options.method || 'GET',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  };

  if (options.body !== undefined) {
    init.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, init);
  const payload = await response.json().catch(() => ({ ok: false, message: '服务端返回了无法解析的内容。' }));

  if (!response.ok || payload.ok === false) {
    throw new Error(payload.message || '请求失败。');
  }

  return payload;
}

function setNotice(message, type = 'info') {
  state.notice = { message, type };
  setTimeout(() => {
    state.notice = { message: '', type: '' };
  }, 3000);
}

async function loadConfigFiles() {
  try {
    state.loading = true;
    const [navbarData, sidebarData] = await Promise.all([
      request('/config/navbar/raw'),
      request('/config/sidebar/raw'),
    ]);
    state.navbarCode = navbarData.content || '';
    state.sidebarCode = sidebarData.content || '';
  } catch (error) {
    setNotice(error.message, 'error');
  } finally {
    state.loading = false;
  }
}

async function saveCurrentFile() {
  try {
    state.saving = true;
    const endpoint = state.activeTab === 'navbar' ? '/config/navbar/raw' : '/config/sidebar/raw';
    const content = state.activeTab === 'navbar' ? state.navbarCode : state.sidebarCode;

    await request(endpoint, {
      method: 'POST',
      body: { content },
    });

    setNotice(`${state.activeTab === 'navbar' ? 'navbar.ts' : 'sidebar.ts'} 已保存`, 'success');
  } catch (error) {
    setNotice(error.message, 'error');
  } finally {
    state.saving = false;
  }
}

async function refreshCurrentFile() {
  await loadConfigFiles();
  setNotice('配置已刷新', 'info');
}

onMounted(async () => {
  await loadConfigFiles();
});
</script>

<template>
  <div class="config-manager">
    <div v-if="state.notice.message" class="notice-banner" :class="`is-${state.notice.type}`">
      <span>{{ state.notice.message }}</span>
    </div>

    <div class="config-header">
      <div class="config-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="config-tab"
          :class="{ 'is-active': state.activeTab === tab.key }"
          @click="state.activeTab = tab.key"
        >
          <component :is="tab.icon" />
          <span>{{ tab.label }}</span>
        </button>
      </div>

      <div class="config-actions">
        <a-button @click="refreshCurrentFile" :loading="state.loading">
          <template #icon><IconRefresh /></template>
          刷新
        </a-button>
        <a-button type="primary" @click="saveCurrentFile" :loading="state.saving">
          <template #icon><IconSave /></template>
          保存
        </a-button>
      </div>
    </div>

    <div v-if="state.loading" class="loading-state">
      <a-spin size="large" />
      <p>加载配置中...</p>
    </div>

    <div v-else class="config-editor">
      <div class="editor-hint">
        <p>直接编辑 {{ state.activeTab === 'navbar' ? 'navbar.ts' : 'sidebar.ts' }} 文件内容</p>
        <p>文件位置: docs/.vuepress/{{ state.activeTab }}.ts</p>
      </div>

      <a-textarea
        v-if="state.activeTab === 'navbar'"
        v-model="state.navbarCode"
        :auto-size="{ minRows: 20, maxRows: 40 }"
        placeholder="navbar.ts 内容"
        class="code-editor"
      />
      <a-textarea
        v-else
        v-model="state.sidebarCode"
        :auto-size="{ minRows: 20, maxRows: 40 }"
        placeholder="sidebar.ts 内容"
        class="code-editor"
      />
    </div>
  </div>
</template>

<style scoped>
.config-manager {
  display: grid;
  gap: 20px;
}

.notice-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-fill-1);
  color: var(--color-text-2);
}

.notice-banner.is-success {
  border-color: rgb(var(--success-6));
  background: var(--color-success-light-1);
  color: rgb(var(--success-6));
}

.notice-banner.is-error {
  border-color: rgb(var(--danger-6));
  background: var(--color-danger-light-1);
  color: rgb(var(--danger-6));
}

.notice-banner.is-info {
  border-color: rgb(var(--primary-6));
  background: var(--color-primary-light-1);
  color: rgb(var(--primary-6));
}

.config-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-bg-1);
}

.config-tabs {
  display: flex;
  gap: 8px;
}

.config-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-bg-2);
  color: var(--color-text-2);
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  font-weight: 500;
}

.config-tab:hover {
  background: var(--color-fill-2);
  color: var(--color-text-1);
}

.config-tab.is-active {
  background: rgb(var(--primary-6));
  color: white;
  border-color: rgb(var(--primary-6));
}

.config-actions {
  display: flex;
  gap: 8px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 60px 20px;
  color: var(--color-text-3);
}

.config-editor {
  display: grid;
  gap: 12px;
}

.editor-hint {
  padding: 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-fill-1);
  font-size: 13px;
  color: var(--color-text-3);
}

.editor-hint p {
  margin: 0;
  line-height: 1.6;
}

.code-editor {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
}

.code-editor :deep(textarea) {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
}
</style>
