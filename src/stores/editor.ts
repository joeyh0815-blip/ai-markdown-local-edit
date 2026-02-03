import { defineStore } from "pinia";
import type {
  TextHighlight,
  SelectionBoxPosition,
  DocumentVersion,
} from "@/types/editor";

export const useEditorStore = defineStore("editor", {
  state: () => ({
    // 当前完整文档内容
    fullMarkdown: "" as string,

    // 当前选区信息
    currentHighlight: null as TextHighlight | null,

    // 选区输入框状态
    selectionBox: {
      top: 0,
      left: 0,
      visible: false,
    } as SelectionBoxPosition,

    // 请求中状态
    isRequesting: false,

    // 版本历史栈
    versions: [] as DocumentVersion[],

    // 当前版本索引（指向 versions 数组）
    currentVersionIndex: -1,
  }),

  getters: {
    /**
     * 当前版本对象
     */
    currentVersion(state): DocumentVersion | null {
      if (
        state.currentVersionIndex < 0 ||
        state.currentVersionIndex >= state.versions.length
      ) {
        return null;
      }
      return state.versions[state.currentVersionIndex] || null;
    },

    /**
     * 是否可以回退到上一版本
     */
    canGoBack(state): boolean {
      return state.currentVersionIndex > 0;
    },

    /**
     * 是否可以前进到下一版本
     */
    canGoForward(state): boolean {
      return state.currentVersionIndex < state.versions.length - 1;
    },
  },

  actions: {
    /**
     * 设置文档内容
     */
    setContent(content: string) {
      this.fullMarkdown = content;
    },

    /**
     * 替换文档内容的指定部分
     */
    replaceContent(startIndex: number, endIndex: number, newContent: string) {
      // 这里需要实现替换逻辑
      // 注意：实际项目中，这里应该通过编辑器实例来进行替换
      // 暂时使用字符串操作作为降级方案
      if (startIndex !== -1 && endIndex !== -1) {
        this.fullMarkdown = 
          this.fullMarkdown.substring(0, startIndex) +
          newContent +
          this.fullMarkdown.substring(endIndex);
      }
    },

    /**
     * 设置选区信息
     */
    setHighlight(highlight: TextHighlight | null) {
      this.currentHighlight = highlight;
    },

    /**
     * 设置选区输入框位置
     */
    setSelectionBoxPosition(position: Partial<SelectionBoxPosition>) {
      this.selectionBox = { ...this.selectionBox, ...position };
    },

    /**
     * 设置请求状态
     */
    setRequesting(status: boolean) {
      this.isRequesting = status;
    },

    /**
     * 添加版本到历史
     */
    addVersion(content: string, historyId?: string) {
      const newVersion: DocumentVersion = {
        version: this.versions.length + 1,
        content,
        timestamp: Date.now(),
        historyId,
      };

      // 移除当前版本之后的所有版本
      if (this.currentVersionIndex < this.versions.length - 1) {
        this.versions = this.versions.slice(0, this.currentVersionIndex + 1);
      }

      this.versions.push(newVersion);
      this.currentVersionIndex = this.versions.length - 1;
    },

    /**
     * 切换到指定版本
     */
    switchToVersion(index: number) {
      if (index >= 0 && index < this.versions.length) {
        this.currentVersionIndex = index;
        const version = this.versions[index];
        if (version) {
          this.fullMarkdown = version.content;
        }
      }
    },

    /**
     * 回退到上一版本
     */
    goBack() {
      if (this.canGoBack) {
        this.switchToVersion(this.currentVersionIndex - 1);
      }
    },

    /**
     * 前进到下一版本
     */
    goForward() {
      if (this.canGoForward) {
        this.switchToVersion(this.currentVersionIndex + 1);
      }
    },
  },
});
