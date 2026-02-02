<template>
  <div class="history-item">
    <div class="history-item-header" @click="$emit('toggle-expand', historyItem.id)">
      <div class="history-item-time">
        {{ formatTime(historyItem.timestamp) }}
      </div>
      <div class="history-item-content">
        <div class="history-item-instruction">
          {{ historyItem.instruction }}
        </div>
        <div class="history-item-preview">
          {{ historyItem.resultPreview }}
        </div>
      </div>
      <div class="history-item-expand">
        <el-icon>
          <{{ isExpanded ? 'ArrowUp' : 'ArrowDown' }} />
        </el-icon>
      </div>
    </div>
    <div v-if="isExpanded" class="history-item-details">
      <div class="history-item-section">
        <h4>原始文本</h4>
        <pre>{{ historyItem.selectedText }}</pre>
      </div>
      <div class="history-item-section">
        <h4>修改结果</h4>
        <pre>{{ historyItem.resultFull }}</pre>
      </div>
      <div class="history-item-section">
        <h4>版本信息</h4>
        <p>版本号：{{ historyItem.versionNumber }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowUp, ArrowDown } from '@element-plus/icons-vue';
import type { EditHistoryItem } from '@/types/editor';

interface Props {
  historyItem: EditHistoryItem;
  isExpanded: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: 'toggle-expand', id: string): void;
}>();

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
</script>

<style scoped>
.history-item {
  margin-bottom: 8px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
}

.history-item-header {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  background-color: #f9f9f9;
  transition: background-color 0.2s;
}

.history-item-header:hover {
  background-color: #f5f5f5;
}

.history-item-time {
  font-size: 12px;
  color: #999;
  min-width: 80px;
  margin-right: 12px;
}

.history-item-content {
  flex: 1;
  min-width: 0;
}

.history-item-instruction {
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-item-preview {
  font-size: 12px;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-item-expand {
  margin-left: 8px;
  color: #999;
}

.history-item-details {
  padding: 12px;
  background-color: white;
  border-top: 1px solid #e0e0e0;
}

.history-item-section {
  margin-bottom: 16px;
}

.history-item-section:last-child {
  margin-bottom: 0;
}

.history-item-section h4 {
  margin: 0 0 8px 0;
  font-size: 12px;
  font-weight: 600;
  color: #666;
}

.history-item-section pre {
  margin: 0;
  padding: 8px;
  background-color: #f9f9f9;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.4;
  overflow-x: auto;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.history-item-section p {
  margin: 0;
  font-size: 12px;
  color: #666;
}
</style>
