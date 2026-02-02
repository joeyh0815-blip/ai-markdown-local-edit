<template>
  <el-toast
    v-model="isVisible"
    type="error"
    :message="message"
    :duration="duration"
    :show-close="true"
  />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

interface Props {
  visible: boolean;
  message: string;
  duration?: number;
}

const props = withDefaults(defineProps<Props>(), {
  duration: 3000,
});

const isVisible = ref(props.visible);

watch(() => props.visible, (newValue) => {
  isVisible.value = newValue;
});

watch(isVisible, (newValue) => {
  if (!newValue) {
    // 当 toast 关闭时，通知父组件
    emit('update:visible', false);
  }
});

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void;
}>();
</script>

<style scoped>
/* 可根据需要添加自定义样式 */
</style>
