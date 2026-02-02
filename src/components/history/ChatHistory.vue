<template>
  <div class="chat-history">
    <div class="history-header">
      <h3>修改历史</h3>
      <el-button
        size="small"
        @click="toggleExpandAll"
      >
        {{ isExpandAll ? '收起全部' : '展开全部' }}
      </el-button>
    </div>
    <div class="history-list">
      <HistoryItem
        v-for="item in historyStore.sortedHistoryItems"
        :key="item.id"
        :history-item="item"
        :is-expanded="expandedItems.includes(item.id)"
        @toggle-expand="toggleExpand(item.id)"
      />
      <div v-if="historyStore.sortedHistoryItems.length === 0" class="empty-history">
        暂无修改历史
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useHistoryStore } from '@/stores/history';
import HistoryItem from './HistoryItem.vue';

const historyStore = useHistoryStore();
const expandedItems = ref<string[]>([]);

const isExpandAll = computed(() => {
  return expandedItems.value.length === historyStore.sortedHistoryItems.length;
});

const toggleExpand = (id: string) => {
  const index = expandedItems.value.indexOf(id);
  if (index > -1) {
    expandedItems.value.splice(index, 1);
  } else {
    expandedItems.value.push(id);
  }
};

const toggleExpandAll = () => {
  if (isExpandAll.value) {
    expandedItems.value = [];
  } else {
    expandedItems.value = historyStore.sortedHistoryItems.map(item => item.id);
  }
};
</script>

<style scoped>
.chat-history {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: white;
  border-right: 1px solid #e0e0e0;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e0e0e0;
}

.history-header h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.history-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.empty-history {
  text-align: center;
  padding: 48px 16px;
  color: #999;
  font-size: 14px;
}
</style>
