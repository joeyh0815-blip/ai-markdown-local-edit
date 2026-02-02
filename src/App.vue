<template>
  <div class="app">
    <EditorToolbar />
    <div class="app-content">
      <div class="app-sidebar">
        <ChatHistory />
      </div>
      <div class="app-main">
        <MarkdownEditor />
      </div>
    </div>
    <LoadingSpinner :visible="appStore.isLoading" text="正在处理..." />
    <ErrorToast v-model:visible="showError" :message="appStore.error || ''" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue';
import EditorToolbar from './components/editor/EditorToolbar.vue';
import MarkdownEditor from './components/editor/MarkdownEditor.vue';
import ChatHistory from './components/history/ChatHistory.vue';
import LoadingSpinner from './components/common/LoadingSpinner.vue';
import ErrorToast from './components/common/ErrorToast.vue';
import { useAppStore } from './stores/app';
import { useEditorStore } from './stores/editor';
import { loadDocumentContent, loadVersionHistory, loadEditHistory } from './utils/storage';

const appStore = useAppStore();
const editorStore = useEditorStore();

const showError = computed({
  get: () => !!appStore.error,
  set: (value) => {
    if (!value) {
      appStore.clearError();
    }
  }
});

onMounted(() => {
  try {
    appStore.setLoading(true);

    // 加载本地存储的内容
    const savedContent = loadDocumentContent();
    if (savedContent) {
      editorStore.setContent(savedContent);
    }

    // 加载版本历史
    const savedVersions = loadVersionHistory();
    if (savedVersions && savedVersions.length > 0) {
      // 这里需要实现加载版本历史的逻辑
    }

    // 加载编辑历史
    const savedHistory = loadEditHistory();
    if (savedHistory && savedHistory.length > 0) {
      // 这里需要实现加载编辑历史的逻辑
    }

    appStore.setInitialized(true);
  } catch (error) {
    appStore.setError('初始化失败');
    console.error('初始化失败:', error);
  } finally {
    appStore.setLoading(false);
  }
});
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #333;
  background-color: #f5f5f5;
}

/* App容器 */
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 内容区域 */
.app-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 侧边栏 */
.app-sidebar {
  width: 300px;
  min-width: 300px;
  max-width: 400px;
  background-color: white;
  border-right: 1px solid #e0e0e0;
  overflow-y: auto;
}

/* 主内容区 */
.app-main {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background-color: #f9f9f9;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .app-sidebar {
    width: 250px;
    min-width: 250px;
  }

  .app-main {
    padding: 16px;
  }
}
</style>
