<script setup>
import { IconPlus, IconEdit, IconDelete, IconSave, IconRefresh, IconFolder } from '@arco-design/web-vue/es/icon';
import { computed, reactive, ref } from 'vue';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({ strategy: 'merge', routes: {} }),
  },
});

const emit = defineEmits(['save', 'refresh', 'generate']);

const state = reactive({
  strategy: props.config.strategy || 'merge',
  routes: JSON.parse(JSON.stringify(props.config.routes || {})),
  selectedRoute: '',
  editingRoute: '',
  editingItems: [],
  showRouteDialog: false,
  showItemDialog: false,
  editingItemIndex: -1,
  editingItem: null,
});

const strategyOptions = [
  { label: '合并模式 - 与原有侧边栏合并', value: 'merge' },
  { label: '替换模式 - 完全替换原有侧边栏', value: 'replace' },
];

const routeList = computed(() => {
  return Object.keys(state.routes).map(routeBase => ({
    routeBase,
    items: state.routes[routeBase],
  }));
});

const currentRouteItems = computed(() => {
  return state.selectedRoute ? state.routes[state.selectedRoute] : [];
});

function selectRoute(routeBase) {
  state.selectedRoute = routeBase;
}

function addRoute() {
  state.editingRoute = '';
  state.editingItems = [];
  state.showRouteDialog = true;
}

function editRoute(routeBase) {
  state.editingRoute = routeBase;
  state.editingItems = JSON.parse(JSON.stringify(state.routes[routeBase] || []));
  state.showRouteDialog = true;
}

function deleteRoute(routeBase) {
  delete state.routes[routeBase];
  if (state.selectedRoute === routeBase) {
    state.selectedRoute = '';
  }
}

function saveRoute() {
  if (!state.editingRoute) return;
  state.routes[state.editingRoute] = state.editingItems;
  state.selectedRoute = state.editingRoute;
  state.showRouteDialog = false;
}

function cancelRouteEdit() {
  state.showRouteDialog = false;
  state.editingRoute = '';
  state.editingItems = [];
}

function createEmptyItem() {
  return {
    text: '',
    link: '',
    collapsed: false,
    items: [],
  };
}

function addItem() {
  state.editingItemIndex = -1;
  state.editingItem = createEmptyItem();
  state.showItemDialog = true;
}

function editItem(index) {
  state.editingItemIndex = index;
  state.editingItem = JSON.parse(JSON.stringify(state.editingItems[index]));
  state.showItemDialog = true;
}

function deleteItem(index) {
  state.editingItems.splice(index, 1);
}

function saveItem() {
  if (!state.editingItem.text) return;

  if (state.editingItemIndex >= 0) {
    state.editingItems[state.editingItemIndex] = state.editingItem;
  } else {
    state.editingItems.push(state.editingItem);
  }

  state.showItemDialog = false;
  state.editingItem = null;
  state.editingItemIndex = -1;
}

function cancelItemEdit() {
  state.showItemDialog = false;
  state.editingItem = null;
  state.editingItemIndex = -1;
}

function saveConfig() {
  emit('save', {
    strategy: state.strategy,
    routes: state.routes,
  });
}

function refreshConfig() {
  emit('refresh');
}

function generateFromFolder() {
  emit('generate');
}

const hasChanges = computed(() => {
  return JSON.stringify({ strategy: state.strategy, routes: state.routes }) !==
         JSON.stringify(props.config);
});
</script>

<template>
  <div class="sidebar-editor">
    <div class="editor-toolbar">
      <a-space>
        <a-button type="primary" @click="addRoute">
          <template #icon><icon-plus /></template>
          添加路由
        </a-button>
        <a-button @click="generateFromFolder">
          <template #icon><icon-folder /></template>
          从文件夹生成
        </a-button>
        <a-button :disabled="!hasChanges" status="success" @click="saveConfig">
          <template #icon><icon-save /></template>
          保存配置
        </a-button>
        <a-button @click="refreshConfig">
          <template #icon><icon-refresh /></template>
          刷新
        </a-button>
      </a-space>
    </div>

    <div class="editor-section">
      <label class="field-block">
        <span>合并策略</span>
        <a-radio-group v-model="state.strategy" direction="vertical">
          <a-radio v-for="opt in strategyOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </a-radio>
        </a-radio-group>
      </label>
    </div>

    <div class="editor-layout">
      <div class="routes-panel">
        <h3>侧边栏路由</h3>
        <div v-if="routeList.length === 0" class="empty-state">
          <a-empty description="暂无路由配置" />
        </div>
        <div v-else class="routes-list">
          <div
            v-for="route in routeList"
            :key="route.routeBase"
            class="route-item"
            :class="{ 'is-active': state.selectedRoute === route.routeBase }"
            @click="selectRoute(route.routeBase)"
          >
            <div class="route-content">
              <strong>{{ route.routeBase }}</strong>
              <span>{{ route.items.length }} 个分组</span>
            </div>
            <div class="route-actions">
              <a-button size="small" @click.stop="editRoute(route.routeBase)">
                <template #icon><icon-edit /></template>
              </a-button>
              <a-button size="small" status="danger" @click.stop="deleteRoute(route.routeBase)">
                <template #icon><icon-delete /></template>
              </a-button>
            </div>
          </div>
        </div>
      </div>

      <div class="items-panel">
        <h3>侧边栏内容</h3>
        <div v-if="!state.selectedRoute" class="empty-state">
          <a-empty description="请先选择一个路由" />
        </div>
        <div v-else-if="currentRouteItems.length === 0" class="empty-state">
          <a-empty description="该路由暂无内容" />
        </div>
        <div v-else class="items-preview">
          <div v-for="(group, index) in currentRouteItems" :key="index" class="sidebar-group">
            <div class="group-header">
              <strong>{{ group.text }}</strong>
              <span v-if="group.collapsed">(默认折叠)</span>
            </div>
            <div v-if="group.items && group.items.length" class="group-items">
              <div v-for="(item, idx) in group.items" :key="idx" class="group-item">
                {{ item.text }}
                <span v-if="item.link">→ {{ item.link }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <a-modal
      v-model:visible="state.showRouteDialog"
      :title="state.editingRoute ? '编辑路由' : '添加路由'"
      width="800px"
      @ok="saveRoute"
      @cancel="cancelRouteEdit"
    >
      <div class="route-edit-form">
        <label class="field-block">
          <span>路由基础路径 *</span>
          <a-input v-model="state.editingRoute" placeholder="例如：/notes/ai/" />
        </label>

        <div class="items-editor">
          <div class="items-editor-header">
            <h4>侧边栏分组</h4>
            <a-button size="small" @click="addItem">
              <template #icon><icon-plus /></template>
              添加分组
            </a-button>
          </div>

          <div v-if="state.editingItems.length === 0" class="empty-state">
            <a-empty description="暂无分组" />
          </div>
          <div v-else class="editing-items-list">
            <div
              v-for="(item, index) in state.editingItems"
              :key="index"
              class="editing-item-card"
            >
              <div class="item-content">
                <strong>{{ item.text }}</strong>
                <span v-if="item.link">链接: {{ item.link }}</span>
                <span v-if="item.items && item.items.length">子项: {{ item.items.length }} 个</span>
              </div>
              <div class="item-actions">
                <a-button size="small" @click="editItem(index)">
                  <template #icon><icon-edit /></template>
                </a-button>
                <a-button size="small" status="danger" @click="deleteItem(index)">
                  <template #icon><icon-delete /></template>
                </a-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <a-modal
      v-model:visible="state.showItemDialog"
      :title="state.editingItemIndex >= 0 ? '编辑分组' : '添加分组'"
      width="600px"
      @ok="saveItem"
      @cancel="cancelItemEdit"
    >
      <div v-if="state.editingItem" class="item-edit-form">
        <label class="field-block">
          <span>分组名称 *</span>
          <a-input v-model="state.editingItem.text" placeholder="例如：AI 基础" />
        </label>
        <label class="field-block">
          <span>链接地址</span>
          <a-input v-model="state.editingItem.link" placeholder="留空表示这是一个分组" />
        </label>
        <label class="checkbox-row">
          <a-switch v-model="state.editingItem.collapsed" />
          <span>默认折叠</span>
        </label>
      </div>
    </a-modal>
  </div>
</template>

<style scoped>
.sidebar-editor {
  display: grid;
  gap: 20px;
}

.editor-toolbar {
  padding: 16px;
  border: 1px solid var(--cms-border);
  border-radius: var(--cms-radius-md);
  background: var(--cms-surface-soft);
}

.editor-section {
  padding: 20px;
  border: 1px solid var(--cms-border);
  border-radius: var(--cms-radius-md);
  background: var(--cms-surface);
}

.editor-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.routes-panel,
.items-panel {
  padding: 20px;
  border: 1px solid var(--cms-border);
  border-radius: var(--cms-radius-md);
  background: var(--cms-surface);
}

.routes-panel h3,
.items-panel h3 {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
}

.routes-list,
.editing-items-list {
  display: grid;
  gap: 12px;
}

.route-item,
.editing-item-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1px solid var(--cms-border);
  border-radius: var(--cms-radius-sm);
  background: linear-gradient(180deg, #ffffff 0%, #fafbfc 100%);
  cursor: pointer;
  transition: var(--cms-transition);
}

.route-item:hover,
.editing-item-card:hover {
  border-color: var(--cms-primary);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
}

.route-item.is-active {
  border-color: var(--cms-primary);
  background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%);
}

.route-content,
.item-content {
  flex: 1;
  display: grid;
  gap: 4px;
  min-width: 0;
}

.route-content strong,
.item-content strong {
  font-size: 14px;
  color: var(--cms-text);
}

.route-content span,
.item-content span {
  font-size: 12px;
  color: var(--cms-text-soft);
}

.route-actions,
.item-actions {
  display: flex;
  gap: 8px;
}

.field-block {
  display: grid;
  gap: 8px;
}

.field-block > span {
  color: var(--cms-text-soft);
  font-size: 13px;
  font-weight: 600;
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.route-edit-form,
.item-edit-form {
  display: grid;
  gap: 16px;
  padding: 16px 0;
}

.items-editor {
  display: grid;
  gap: 12px;
}

.items-editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.items-editor-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.items-preview {
  display: grid;
  gap: 16px;
}

.sidebar-group {
  padding: 14px;
  border: 1px solid var(--cms-border);
  border-radius: var(--cms-radius-sm);
  background: #fafbfc;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
}

.group-header span {
  font-size: 12px;
  font-weight: 400;
  color: var(--cms-text-soft);
}

.group-items {
  display: grid;
  gap: 8px;
  padding-left: 16px;
}

.group-item {
  font-size: 13px;
  color: var(--cms-text-soft);
}

.group-item span {
  color: var(--cms-text-faint);
}

.empty-state {
  padding: 40px 20px;
}

@media (max-width: 1280px) {
  .editor-layout {
    grid-template-columns: 1fr;
  }
}
</style>
