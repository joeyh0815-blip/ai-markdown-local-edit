import { useEditorStore } from '@/stores/editor';
import { useHistoryStore } from '@/stores/history';
import { useAppStore } from '@/stores/app';
import { llmEditRequest } from '@/api/llm';
import type { LLMEditRequest } from '@/types/api';

export function useLLMRequest() {
  const editorStore = useEditorStore();
  const historyStore = useHistoryStore();
  const appStore = useAppStore();

  const submitEditRequest = async (instruction: string) => {
    if (!editorStore.currentHighlight) {
      return;
    }

    try {
      editorStore.setRequesting(true);
      appStore.setLoading(true);
      appStore.clearError();

      const requestData: LLMEditRequest = {
        selectedText: editorStore.currentHighlight.selectedText,
        markdownBlock: editorStore.currentHighlight.markdownBlock,
        fullMarkdown: editorStore.currentHighlight.fullMarkdown,
        instruction,
      };

      const response = await llmEditRequest(requestData);

      if (response.success) {
        // 更新文档内容
        const updatedContent = editorStore.fullMarkdown.replace(
          editorStore.currentHighlight.markdownBlock,
          response.updatedBlock
        );

        // 生成历史记录ID
        const historyId = `history-${Date.now()}`;

        // 添加版本历史
        editorStore.addVersion(updatedContent, historyId);

        // 添加编辑历史记录
        historyStore.addHistoryItem({
          id: historyId,
          timestamp: Date.now(),
          selectedText: editorStore.currentHighlight.selectedText,
          instruction,
          resultPreview: response.updatedBlock.substring(0, 100) + (response.updatedBlock.length > 100 ? '...' : ''),
          resultFull: response.updatedBlock,
          versionNumber: editorStore.versions.length,
        });

        // 更新编辑器内容
        editorStore.setContent(updatedContent);
      } else {
        appStore.setError(response.error || '请求失败，请重试');
      }
    } catch (error) {
      appStore.setError('网络错误，请检查网络连接');
      console.error('LLM请求失败:', error);
    } finally {
      editorStore.setRequesting(false);
      appStore.setLoading(false);
    }
  };

  return {
    submitEditRequest,
  };
}
