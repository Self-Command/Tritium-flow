<script setup>
import { Icon } from '@iconify/vue';
import { computed } from 'vue';

const props = defineProps({
  provider: {
    type: String,
    default: 'iconify',
  },
  name: {
    type: [String, Object],
    default: '',
  },
  src: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: '',
  },
  size: {
    type: [String, Number],
    default: '',
  },
  color: {
    type: String,
    default: '',
  },
});

const iconSrc = computed(() => {
  if (props.src) {
    return props.src;
  }

  if (typeof props.name === 'string' && (props.name.startsWith('/') || /^https?:\/\//.test(props.name))) {
    return props.name;
  }

  return '';
});

const inlineSvg = computed(() => {
  return typeof props.name === 'object' && props.name?.svg ? props.name.svg : '';
});

const iconName = computed(() => {
  return typeof props.name === 'string' ? props.name : '';
});

const iconStyle = computed(() => {
  const size = props.size ? (String(Number(props.size)) === String(props.size) ? `${props.size}px` : String(props.size)) : '';

  return {
    width: size || undefined,
    height: size || undefined,
    color: props.color || undefined,
  };
});
</script>

<template>
  <img v-if="iconSrc" class="preview-icon-image" :src="iconSrc" :alt="alt || iconName" :style="iconStyle" />
  <span v-else-if="inlineSvg" class="preview-icon-svg" :style="iconStyle" v-html="inlineSvg" />
  <Icon v-else-if="provider === 'iconify' && iconName" :icon="iconName" class="preview-iconify" :style="iconStyle" />
  <span v-else class="preview-icon-placeholder" />
</template>

<style scoped>
.preview-icon-image,
.preview-icon-svg,
.preview-iconify,
.preview-icon-placeholder {
  display: inline-flex;
  width: 1.2em;
  height: 1.2em;
  vertical-align: middle;
}

.preview-icon-svg :deep(svg) {
  width: 100%;
  height: 100%;
}
</style>
