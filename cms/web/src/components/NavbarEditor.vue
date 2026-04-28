<script setup>
import { IconPlus, IconEdit, IconDelete, IconDragDot, IconSave, IconRefresh } from '@arco-design/web-vue/es/icon';
import { computed, reactive, ref } from 'vue';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({ strategy: 'append', items: [] }),
  },
});

const emit = defineEmits(['save', 'refresh']);

const state = reactive({
  strategy: props.config.strategy || 'append',
  items: JSON.parse(JSON.stringify(props.config.items || [])),
  editingIndex: -1,
  editingItem: null,
  showDialog: false,
});

const strategyOptions = [
  { label: '追加模式 - 在原有导航栏后追加', value: 'append' },
  { label: '替换模式 - 完全替换原有导航栏', value: 'replace' },
];

function createEmptyItem() {
  return {
    text: '',
    link: '',
    icon: '',
    items: [],
  };
}

function addItem() {
  state.editingIndex = -1;
  state.editingItem = createEmptyItem();
  state.showDialog = true;
}

function editItem(index) {
  state.editingIndex = index;
  state.editingItem = JSON.parse(JSON.stringify(state.items[index]));
  state.showDialog = true;
}

function deleteItem(index) {
  state.items.splice(index, 1);
}

function saveEditingItem() {
  if (!state.editingItem.text) {
    return;
  }

  if (state.editingIndex >= 0) {
    state.items[state.editingIndex] = state.editingItem;
  } else {
    state.items.push(state.editingItem);
  }

  state.showDialog = false;
  state.editingItem = null;
  state.editingIndex = -1;
}

function cancelEdit() {
  state.showDialog = false;
  state.editingItem = null;
  state.editingIndex = -1;
}

function saveConfig() {
  emit('save', {
    strategy: state.strategy,
    items: state.items,
  });
}

function refreshConfig() {
  emit('refresh');
}

const hasChanges = computed(() => {
  return JSON.stringify({ strategy: state.strategy, items: state.items }) !==
         JSON.stringify(props.config);
});
</script>

<template>
  <div class="navbar-editor">
    <div class="editor-toolbar">
      <a-space>
        <a-button type="primary" @click="addItem">
          <template #icon><icon-plus /></template>
          添加菜单项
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

    <div class="editor-section">
      <h3>导航栏菜单项</h3>
      <div v-if="state.items.length === 0" class="empty-state">
        <a-empty description="暂无菜单项，点击上方按钮添加" />
      </div>
      <div v-else class="navbar-items-list">
        <div
          v-for="(item, index) in state.items"
          :key="index"
          class="navbar-item-card"
        >
          <div class="item-drag-handle">
            <icon-drag-dot />
          </div>
          <div class="item-content">
            <strong>{{ item.text }}</strong>
            <span v-if="item.link">链接: {{ item.link }}</span>
            <span v-if="item.items && item.items.length">子菜单: {{ item.items.length }} 项</span>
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

    <a-modal
      v-model:visible="state.showDialog"
      :title="state.editingIndex >= 0 ? '编辑菜单项' : '添加菜单项'"
      width="600px"
      @ok="saveEditingItem"
      @cancel="cancelEdit"
    >
      <div v-if="state.editingItem" class="edit-form">
        <label class="field-block">
          <span>菜单文本 *</span>
          <a-input v-model="state.editingItem.text" placeholder="例如：首页" />
        </label>
        <label class="field-block">
          <span>链接地址</span>
          <a-input v-model="state.editingItem.link" placeholder="例如：/" />
        </label>
        <label class="field-block">
          <span>图标</span>
          <a-input v-model="state.editingItem.icon" placeholder="例如：home" />
        </label>
      </div>
    </a-modal>
  </div>
</template>

<style scoped>
.navbar-editor {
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

.editor-section h3 {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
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

.navbar-items-list {
  display: grid;
  gap: 12px;
}

.navbar-item-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1px solid var(--cms-border);
  border-radius: var(--cms-radius-sm);
  background: linear-gradient(180deg, #ffffff 0%, #fafbfc 100%);
  transition: var(--cms-transition);
}

.navbar-item-card:hover {
  border-color: var(--cms-primary);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
}

.item-drag-handle {
  flex: none;
  color: var(--cms-text-faint);
  cursor: move;
}

.item-content {
  flex: 1;
  display: grid;
  gap: 4px;
  min-width: 0;
}

.item-content strong {
  font-size: 14px;
  color: var(--cms-text);
}

.item-content span {
  font-size: 12px;
  color: var(--cms-text-soft);
}

.item-actions {
  display: flex;
  gap: 8px;
}

.edit-form {
  display: grid;
  gap: 16px;
  padding: 16px 0;
}

.empty-state {
  padding: 40px 20px;
}
</style>
