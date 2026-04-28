<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  compact: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: '',
  },
  uploading: {
    type: Boolean,
    default: false,
  },
  uploadFeedback: {
    type: Object,
    default: () => ({ type: '', message: '' }),
  },
});

const emit = defineEmits(['fullscreen-change', 'ready', 'update:modelValue', 'upload-files']);

const textareaRef = ref(null);
const attachmentInputRef = ref(null);
const isFullscreen = ref(false);
const lastSelectionRef = ref({ start: 0, end: 0 });

const quickActions = [
  { key: 'h2', label: 'H2', description: '二级标题' },
  { key: 'bold', label: 'B', description: '加粗' },
  { key: 'italic', label: 'I', description: '斜体' },
  { key: 'quote', label: '""', description: '引用' },
  { key: 'list', label: '•', description: '列表' },
  { key: 'code', label: '</>', description: '代码块' },
  { key: 'link', label: 'Link', description: '链接' },
  { key: 'math', label: '$$', description: '公式块' },
];

const currentValue = computed(() => props.modelValue || '');
const editorRows = computed(() => (props.compact ? 14 : 24));
const editorShellStyle = computed(() => ({
  '--source-editor-height': isFullscreen.value
    ? (props.compact ? 'calc(100vh - 290px)' : 'calc(100vh - 245px)')
    : (props.compact ? 'max(420px, 58vh)' : 'clamp(620px, 72vh, 860px)'),
}));
const feedbackMessage = computed(() => {
  return props.uploadFeedback?.message || '编辑区高度已固定，输入时不会再被内容重新撑开。';
});
const feedbackClass = computed(() => {
  if (props.uploadFeedback?.message) {
    return `is-${props.uploadFeedback.type || 'info'}`;
  }
  return 'is-idle';
});
const lineCount = computed(() => currentValue.value ? currentValue.value.split('\n').length : 1);
const charCount = computed(() => currentValue.value.length);
const wordCount = computed(() => {
  return currentValue.value.trim().split(/\s+/).filter(Boolean).length;
});

function focusEditor() {
  textareaRef.value?.focus?.();
}

function emitValue(value) {
  emit('update:modelValue', value);
}

function rememberSelection() {
  const textarea = textareaRef.value;
  const value = currentValue.value;

  if (!textarea) {
    lastSelectionRef.value = { start: value.length, end: value.length };
    return;
  }

  lastSelectionRef.value = {
    start: textarea.selectionStart,
    end: textarea.selectionEnd,
  };
}

function getSelectionRange() {
  const textarea = textareaRef.value;
  const value = currentValue.value;

  if (!textarea) {
    return lastSelectionRef.value || { start: value.length, end: value.length };
  }

  if (document.activeElement !== textarea) {
    return lastSelectionRef.value;
  }

  return {
    start: textarea.selectionStart,
    end: textarea.selectionEnd,
  };
}

function setSelectionRange(start, end = start) {
  lastSelectionRef.value = { start, end };
  nextTick(() => {
    textareaRef.value?.focus?.();
    textareaRef.value?.setSelectionRange?.(start, end);
  });
}

function replaceSelection(replacement, nextSelection) {
  const { start, end } = getSelectionRange();
  const value = currentValue.value;
  const nextValue = `${value.slice(0, start)}${replacement}${value.slice(end)}`;

  emitValue(nextValue);

  if (nextSelection) {
    setSelectionRange(nextSelection.start, nextSelection.end);
    return;
  }

  const caret = start + replacement.length;
  setSelectionRange(caret, caret);
}

function wrapSelection(prefix, suffix = prefix, placeholder = '内容') {
  const { start, end } = getSelectionRange();
  const value = currentValue.value;
  const selected = value.slice(start, end) || placeholder;
  const nextText = `${prefix}${selected}${suffix}`;

  replaceSelection(nextText, {
    start: start + prefix.length,
    end: start + prefix.length + selected.length,
  });
}

function prefixSelectionLines(prefix) {
  const { start, end } = getSelectionRange();
  const value = currentValue.value;
  const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
  const lineEndIndex = value.indexOf('\n', end);
  const lineEnd = lineEndIndex === -1 ? value.length : lineEndIndex;
  const segment = value.slice(lineStart, lineEnd);
  const prefixed = segment.split('\n').map((line) => `${prefix}${line}`).join('\n');

  const nextValue = `${value.slice(0, lineStart)}${prefixed}${value.slice(lineEnd)}`;
  emitValue(nextValue);

  const extraLength = prefixed.length - segment.length;
  setSelectionRange(start + prefix.length, end + extraLength);
}

function insertBlock(prefix, suffix = '', placeholder = '') {
  const { start, end } = getSelectionRange();
  const value = currentValue.value;
  const selected = value.slice(start, end);
  const center = selected || placeholder;
  const nextText = `${prefix}${center}${suffix}`;
  const nextStart = start + prefix.length;
  const nextEnd = nextStart + center.length;

  replaceSelection(nextText, {
    start: nextStart,
    end: nextEnd,
  });
}

function applyQuickAction(actionKey) {
  switch (actionKey) {
    case 'h2':
      prefixSelectionLines('## ');
      break;
    case 'bold':
      wrapSelection('**', '**', '加粗文本');
      break;
    case 'italic':
      wrapSelection('*', '*', '斜体文本');
      break;
    case 'quote':
      prefixSelectionLines('> ');
      break;
    case 'list':
      prefixSelectionLines('- ');
      break;
    case 'code':
      insertBlock('```\n', '\n```', 'code');
      break;
    case 'link':
      wrapSelection('[', '](https://)', '链接文本');
      break;
    case 'math':
      insertBlock('$$\n', '\n$$', 'x = y + z');
      break;
    default:
      break;
  }
}

function insertMarkdown(markdown) {
  replaceSelection(markdown);
}

function scrollToLine(lineNumber) {
  const textarea = textareaRef.value;
  if (!textarea) return;

  const lines = currentValue.value.split('\n');
  const targetLine = Math.max(1, Math.min(lineNumber, lines.length || 1));
  let cursor = 0;

  for (let index = 0; index < targetLine - 1; index += 1) {
    cursor += lines[index].length + 1;
  }

  const lineHeight = Number.parseFloat(window.getComputedStyle(textarea).lineHeight) || 28;
  textarea.scrollTop = Math.max(0, (targetLine - 2) * lineHeight);
  textarea.focus();
  textarea.setSelectionRange(cursor, cursor);
  rememberSelection();
}

function toggleFullscreen() {
  isFullscreen.value = !isFullscreen.value;
  emit('fullscreen-change', isFullscreen.value);
  nextTick(() => {
    focusEditor();
    rememberSelection();
  });
}

function handleInput(event) {
  emitValue(event.target.value);
  rememberSelection();
}

function handleKeydown(event) {
  if (event.key === 'Tab') {
    event.preventDefault();
    insertMarkdown('  ');
    return;
  }

  if (event.key === 'Escape' && isFullscreen.value) {
    event.preventDefault();
    toggleFullscreen();
  }
}

function openAttachmentPicker() {
  rememberSelection();
  attachmentInputRef.value?.click?.();
}

function handleAttachmentInput(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  if (files.length === 0) return;
  emit('upload-files', files);
}

function getCurrentMode() {
  return 'source';
}

function getScrollElement() {
  return textareaRef.value;
}

onMounted(() => {
  rememberSelection();
  emit('ready');
});

onBeforeUnmount(() => {
  if (isFullscreen.value) {
    emit('fullscreen-change', false);
  }
});

defineExpose({
  focusEditor,
  getCurrentMode,
  getScrollElement,
  getValue: () => currentValue.value,
  insertMarkdown,
  scrollToLine,
  toggleFullscreen,
});
</script>

<template>
  <div
    class="source-editor-shell"
    :class="{ 'is-compact': compact, 'is-fullscreen': isFullscreen }"
    :style="editorShellStyle"
  >
    <div class="source-editor-toolbar">
      <div class="source-editor-action-list">
        <button
          type="button"
          class="editor-action-chip is-upload"
          :disabled="uploading"
          @click="openAttachmentPicker"
        >
          {{ uploading ? '上传中...' : '上传附件' }}
        </button>

        <button
          v-for="action in quickActions"
          :key="action.key"
          type="button"
          class="editor-action-chip"
          :title="action.description"
          @click="applyQuickAction(action.key)"
        >
          {{ action.label }}
        </button>
      </div>

      <button type="button" class="editor-fullscreen-toggle" @click="toggleFullscreen">
        {{ isFullscreen ? '退出全屏' : '全屏编辑' }}
      </button>
    </div>

    <input
      ref="attachmentInputRef"
      class="editor-upload-input"
      type="file"
      multiple
      @change="handleAttachmentInput"
    />

    <div class="source-editor-feedback" :class="feedbackClass">
      {{ feedbackMessage }}
    </div>

    <textarea
      ref="textareaRef"
      class="source-editor-textarea"
      :class="{ 'is-compact': compact }"
      :rows="editorRows"
      :placeholder="placeholder || '在这里直接输入 Markdown 源码，编辑区不会做任何实时渲染。'"
      :value="modelValue"
      spellcheck="false"
      @input="handleInput"
      @keydown="handleKeydown"
      @click="rememberSelection"
      @focus="rememberSelection"
      @keyup="rememberSelection"
      @select="rememberSelection"
    />

    <div class="source-editor-statusbar">
      <div class="source-editor-status-list">
        <span>行 {{ lineCount }}</span>
        <span>字符 {{ charCount }}</span>
        <span>词 {{ wordCount }}</span>
      </div>
      <div class="source-editor-status-hint">
        <span>`Tab` 缩进</span>
        <span>`Esc` 退出全屏</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.source-editor-shell {
  position: relative;
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
  height: var(--source-editor-height);
  min-height: 420px;
  border: 1px solid var(--cms-border, #dfe5ef);
  border-radius: 24px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(247, 250, 255, 0.98) 100%);
  box-shadow: 0 24px 56px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.source-editor-shell.is-fullscreen {
  border-radius: 0;
  box-shadow: none;
}

.source-editor-toolbar,
.source-editor-statusbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
}

.source-editor-toolbar {
  border-bottom: 1px solid rgba(218, 226, 239, 0.88);
  background:
    linear-gradient(180deg, rgba(248, 251, 255, 0.98) 0%, rgba(242, 247, 255, 0.98) 100%);
}

.source-editor-action-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.editor-action-chip,
.editor-fullscreen-toggle {
  border: 1px solid rgba(203, 214, 231, 0.92);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  color: #1f2937;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    border-color 0.16s ease,
    box-shadow 0.16s ease,
    background-color 0.16s ease;
}

.editor-action-chip {
  min-width: 46px;
  padding: 7px 12px;
  font-size: 12px;
  font-weight: 700;
}

.editor-action-chip.is-upload {
  border-color: rgba(22, 93, 255, 0.26);
  background: rgba(22, 93, 255, 0.08);
  color: #165dff;
}

.editor-fullscreen-toggle {
  padding: 9px 14px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.editor-action-chip:hover,
.editor-fullscreen-toggle:hover {
  transform: translateY(-1px);
  border-color: rgba(22, 93, 255, 0.36);
  box-shadow: 0 12px 24px rgba(22, 93, 255, 0.12);
}

.editor-action-chip:disabled,
.editor-fullscreen-toggle:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.editor-upload-input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  border: 0;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

.source-editor-feedback {
  display: flex;
  align-items: center;
  min-height: 46px;
  padding: 10px 18px;
  border-bottom: 1px solid rgba(218, 226, 239, 0.88);
  font-size: 12px;
  line-height: 1.6;
}

.source-editor-feedback.is-idle {
  background: rgba(22, 93, 255, 0.03);
  color: #7b8797;
}

.source-editor-feedback.is-uploading,
.source-editor-feedback.is-info {
  background: rgba(22, 93, 255, 0.08);
  color: #165dff;
}

.source-editor-feedback.is-success {
  background: rgba(0, 180, 42, 0.08);
  color: #137333;
}

.source-editor-feedback.is-error {
  background: rgba(245, 63, 63, 0.08);
  color: #c73838;
}

.source-editor-textarea {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 100%;
  max-height: 100%;
  padding: 24px 26px;
  border: none;
  outline: none;
  resize: none;
  overflow: auto;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(250, 252, 255, 0.96) 100%);
  color: #152033;
  font-family: "JetBrains Mono", "Cascadia Code", "Fira Code", Consolas, monospace;
  font-size: 14px;
  line-height: 1.8;
  tab-size: 2;
}

.source-editor-textarea.is-compact {
  padding: 18px 18px 22px;
}

.source-editor-textarea::placeholder {
  color: #8a97a8;
}

.source-editor-statusbar {
  border-top: 1px solid rgba(218, 226, 239, 0.88);
  background: rgba(249, 251, 255, 0.96);
  color: #5b6b80;
  font-size: 12px;
}

.source-editor-status-list,
.source-editor-status-hint {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

@media (max-width: 960px) {
  .source-editor-shell {
    border-radius: 20px;
  }

  .source-editor-toolbar,
  .source-editor-statusbar {
    flex-direction: column;
    align-items: stretch;
  }

  .editor-fullscreen-toggle {
    width: 100%;
  }

  .source-editor-textarea {
    padding: 18px 16px 20px;
    font-size: 13px;
  }
}
</style>
