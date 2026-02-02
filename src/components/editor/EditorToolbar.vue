<template>
  <div class="editor-toolbar">
    <div class="toolbar-left">
      <h3>Markdown 局部编辑器</h3>
    </div>
    <div class="toolbar-right">
      <el-button @click="editorStore.goBack" :disabled="!editorStore.canGoBack" icon="ArrowLeft">
        上一版本
      </el-button>
      <el-button @click="editorStore.goForward" :disabled="!editorStore.canGoForward" icon="ArrowRight">
        下一版本
      </el-button>
      <el-dropdown>
        <el-button icon="Clock">
          版本历史
          <el-icon class="el-icon--right">
            <ArrowDown />
          </el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item v-for="(version, index) in editorStore.versions" :key="version.version"
              @click="editorStore.switchToVersion(index)"
              :class="{ active: index === editorStore.currentVersionIndex }">
              版本 {{ version.version }}
              <span class="version-time">{{ formatTime(version.timestamp) }}</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useEditorStore } from '@/stores/editor';
import { ArrowLeft, ArrowRight, Clock, ArrowDown } from '@element-plus/icons-vue';

const editorStore = useEditorStore();

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });
};
</script>

<style scoped>
.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background-color: white;
  border-bottom: 1px solid #e0e0e0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.toolbar-left h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.toolbar-right {
  display: flex;
  gap: 8px;
}

.version-time {
  font-size: 12px;
  color: #999;
  margin-left: 8px;
}

:deep(.el-dropdown-menu__item.active) {
  background-color: #ecf5ff;
  color: #409eff;
}
</style>
