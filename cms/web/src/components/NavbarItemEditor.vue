<script setup>
defineOptions({ name: 'NavbarItemEditor' });

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
  depth: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(['remove']);

function ensureChildren() {
  if (!Array.isArray(props.item.items)) {
    props.item.items = [];
  }
}

function addChild() {
  ensureChildren();
  props.item.items.push({
    text: '',
    link: '',
    icon: '',
    items: [],
  });
}

function removeChild(index) {
  ensureChildren();
  props.item.items.splice(index, 1);
}
</script>

<template>
  <div class="nav-item-editor" :style="{ marginLeft: `${depth * 16}px` }">
    <div class="form-grid compact">
      <label>
        <span>名称</span>
        <input v-model="item.text" placeholder="导航名称" />
      </label>

      <label>
        <span>链接</span>
        <input v-model="item.link" placeholder="/notes/example/" />
      </label>

      <label>
        <span>图标</span>
        <input v-model="item.icon" placeholder="twemoji:books" />
      </label>
    </div>

    <div class="editor-actions">
      <button type="button" class="ghost-btn" @click="addChild">添加子项</button>
      <button type="button" class="danger-btn" @click="emit('remove')">删除</button>
    </div>

    <div v-if="Array.isArray(item.items) && item.items.length > 0" class="nested-list">
      <NavbarItemEditor
        v-for="(child, index) in item.items"
        :key="`${depth}-${index}`"
        :item="child"
        :depth="depth + 1"
        @remove="removeChild(index)"
      />
    </div>
  </div>
</template>
