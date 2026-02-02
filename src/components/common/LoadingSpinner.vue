<template>
  <div class="loading-spinner" v-if="visible">
    <div class="spinner"></div>
    <div class="spinner-text" v-if="text">{{ text }}</div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  visible: boolean;
  text?: string;
}

const props = withDefaults(defineProps<Props>(), {
  text: '加载中...',
});
</script>

<style scoped>
.loading-spinner {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #409eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.spinner-text {
  margin-top: 16px;
  font-size: 14px;
  color: #666;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
