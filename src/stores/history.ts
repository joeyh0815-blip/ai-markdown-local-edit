import { defineStore } from "pinia";
import type { EditHistoryItem } from "@/types/editor";

export const useHistoryStore = defineStore("history", {
  state: () => ({
    // 编辑历史记录列表
    historyItems: [] as EditHistoryItem[],
  }),

  getters: {
    /**
     * 按时间倒序排列的历史记录
     */
    sortedHistoryItems(state) {
      return [...state.historyItems].sort((a, b) => b.timestamp - a.timestamp);
    },
  },

  actions: {
    /**
     * 添加历史记录
     */
    addHistoryItem(item: EditHistoryItem) {
      this.historyItems.push(item);
    },

    /**
     * 清空历史记录
     */
    clearHistory() {
      this.historyItems = [];
    },

    /**
     * 根据ID获取历史记录
     */
    getHistoryItemById(id: string): EditHistoryItem | undefined {
      return this.historyItems.find(item => item.id === id);
    },
  },
});
