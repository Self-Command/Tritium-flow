<script setup>
import {
  IconFile,
  IconFolder,
  IconPlus,
  IconDelete,
  IconEdit,
  IconDragArrow,
  IconRefresh,
  IconSearch,
} from '@arco-design/web-vue/es/icon';
import { computed, reactive, ref } from 'vue';

const props = defineProps({
  currentDir: {
    type: String,
    default: '',
  },
  articles: {
    type: Array,
    default: () => [],
  },
  directoryTree: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits([
  'open-article',
  'create-folder',
  'delete-file',
  'delete-folder',
  'rename-file',
  'move-file',
  'refresh',
]);

const state = reactive({
  searchKeyword: '',
  selectedItems: [],
  showCreateFolderDialog: false,
  showRenameDialog: false,
  showMoveDialog: false,
  showDeleteConfirm: false,
  newFolderName: '',
  renamingItem: null,
  newName: '',
  movingItem: null,
  targetDir: '',
  deletingItem: null,
});

const filteredArticles = computed(() => {
  const keyword = state.searchKeyword.trim().toLowerCase();
  if (!keyword) return props.articles;

  return props.articles.filter(article =>
    article.title.toLowerCase().includes(keyword) ||
    article.fileName.toLowerCase().includes(keyword)
  );
});

function selectItem(article) {
  const index = state.selectedItems.findIndex(item => item.path === article.path);
  if (index >= 0) {
    state.selectedItems.splice(index, 1);
  } else {
    state.selectedItems.push(article);
  }
}

function isSelected(article) {
  return state.selectedItems.some(item => item.path === article.path);
}

function openArticle(article) {
  emit('open-article', article.path);
}

function showCreateFolder() {
  state.newFolderName = '';
  state.showCreateFolderDialog = true;
}

function createFolder() {
  if (!state.newFolderName.trim()) return;
  emit('create-folder', {
    targetDir: props.currentDir,
    folderName: state.newFolderName,
  });
  state.showCreateFolderDialog = false;
}

function showRename(article) {
  state.renamingItem = article;
  state.newName = article.fileName;
  state.showRenameDialog = true;
}

function renameFile() {
  if (!state.newName.trim() || !state.renamingItem) return;
  emit('rename-file', {
    oldPath: state.renamingItem.path,
    newName: state.newName,
  });
  state.showRenameDialog = false;
}

function showMove(article) {
  state.movingItem = article;
  state.targetDir = props.currentDir;
  state.showMoveDialog = true;
}

function moveFile() {
  if (!state.targetDir || !state.movingItem) return;
  emit('move-file', {
    sourcePath: state.movingItem.path,
    targetDir: state.targetDir,
  });
  state.showMoveDialog = false;
}

function showDelete(article) {
  state.deletingItem = article;
  state.showDeleteConfirm = true;
}

function deleteFile() {
  if (!state.deletingItem) return;
  emit('delete-file', { filePath: state.deletingItem.path });
  state.showDeleteConfirm = false;
}

function refresh() {
  emit('refresh');
}

function flattenDirectoryTree(nodes, depth = 0, result = []) {
  for (const node of nodes) {
    result.push({
      value: node.value,
      label: `${'  '.repeat(depth)}${node.rawLabel || node.label}`,
    });
    if (Array.isArray(node.children) && node.children.length > 0) {
      flattenDirectoryTree(node.children, depth + 1, result);
    }
  }
  return result;
}

const directoryOptions = computed(() => flattenDirectoryTree(props.directoryTree));
</script>

<template>
  <div class="file-browser">
    <div class="browser-toolbar">
      <a-input
        v-model="state.searchKeyword"
        placeholder="搜索文件..."
        allow-clear
        class="search-input"
      >
        <template #prefix>
          <icon-search />
        </template>
      </a-input>
      <a-space>
        <a-button @click="showCreateFolder">
          <template #icon><icon-plus /></template>
          新建文件夹
        </a-button>
        <a-button @click="refresh">
          <template #icon><icon-refresh /></template>
          刷新
        </a-button>
      </a-space>
    </div>

    <div class="browser-content">
      <div v-if="filteredArticles.length === 0" class="empty-state">
        <a-empty description="当前目录暂无文件" />
      </div>
      <div v-else class="file-list">
        <div
          v-for="article in filteredArticles"
          :key="article.path"
          class="file-item"
          :class="{ 'is-selected': isSelected(article) }"
          @click="openArticle(article)"
        >
          <div class="file-icon">
            <icon-file />
          </div>
          <div class="file-info">
            <strong>{{ article.title }}</strong>
            <span>{{ article.fileName }}</span>
            <span class="file-meta">{{ new Date(article.updatedAt).toLocaleString('zh-CN') }}</span>
          </div>
          <div class="file-actions" @click.stop>
            <a-button size="small" @click="showRename(article)">
              <template #icon><icon-edit /></template>
            </a-button>
            <a-button size="small" @click="showMove(article)">
              <template #icon><icon-drag-arrow /></template>
            </a-button>
            <a-button size="small" status="danger" @click="showDelete(article)">
              <template #icon><icon-delete /></template>
            </a-button>
          </div>
        </div>
      </div>
    </div>

    <a-modal
      v-model:visible="state.showCreateFolderDialog"
      title="新建文件夹"
      @ok="createFolder"
    >
      <a-input v-model="state.newFolderName" placeholder="请输入文件夹名称" />
    </a-modal>

    <a-modal
      v-model:visible="state.showRenameDialog"
      title="重命名文件"
      @ok="renameFile"
    >
      <a-input v-model="state.newName" placeholder="请输入新文件名" />
    </a-modal>

    <a-modal
      v-model:visible="state.showMoveDialog"
      title="移动文件"
      @ok="moveFile"
    >
      <label class="field-block">
        <span>目标目录</span>
        <a-select v-model="state.targetDir" placeholder="选择目标目录">
          <a-option v-for="dir in directoryOptions" :key="dir.value" :value="dir.value">
            {{ dir.label }}
          </a-option>
        </a-select>
      </label>
    </a-modal>

    <a-modal
      v-model:visible="state.showDeleteConfirm"
      title="确认删除"
      status="warning"
      @ok="deleteFile"
    >
      <p>确定要删除文件 "{{ state.deletingItem?.fileName }}" 吗？此操作不可恢复。</p>
    </a-modal>
  </div>
</template>

<style scoped>
.file-browser {
  display: grid;
  gap: 16px;
}

.browser-toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 14px;
  border: 1px solid var(--cms-border);
  border-radius: var(--cms-radius-md);
  background: var(--cms-surface-soft);
}

.search-input {
  flex: 1;
  max-width: 400px;
}

.browser-content {
  min-height: 400px;
}

.file-list {
  display: grid;
  gap: 8px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--cms-border);
  border-radius: var(--cms-radius-sm);
  background: linear-gradient(180deg, #ffffff 0%, #fafbfc 100%);
  cursor: pointer;
  transition: var(--cms-transition);
}

.file-item:hover {
  border-color: var(--cms-primary);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
}

.file-item.is-selected {
  border-color: var(--cms-primary);
  background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%);
}

.file-icon {
  flex: none;
  font-size: 20px;
  color: var(--cms-primary);
}

.file-info {
  flex: 1;
  display: grid;
  gap: 4px;
  min-width: 0;
}

.file-info strong {
  font-size: 14px;
  color: var(--cms-text);
}

.file-info span {
  font-size: 12px;
  color: var(--cms-text-soft);
}

.file-meta {
  font-size: 11px;
  color: var(--cms-text-faint);
}

.file-actions {
  display: flex;
  gap: 6px;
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

.empty-state {
  padding: 60px 20px;
}
</style>
