import { defineStore } from "pinia";

export const useAppStore = defineStore("app", {
  state: () => ({
    // 应用是否初始化完成
    isInitialized: false,
    // 错误信息
    error: null as string | null,
    // 加载状态
    isLoading: false,
  }),

  actions: {
    /**
     * 设置初始化状态
     */
    setInitialized(initialized: boolean) {
      this.isInitialized = initialized;
    },

    /**
     * 设置错误信息
     */
    setError(error: string | null) {
      this.error = error;
    },

    /**
     * 设置加载状态
     */
    setLoading(loading: boolean) {
      this.isLoading = loading;
    },

    /**
     * 清除错误信息
     */
    clearError() {
      this.error = null;
    },
  },
});
