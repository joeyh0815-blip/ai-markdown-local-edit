import { useEditorStore } from '@/stores/editor'
import { useHistoryStore } from '@/stores/history'
import { useAppStore } from '@/stores/app'
import { llmEditRequest } from '@/api/llm'
import type { LLMEditRequest } from '@/types/api'
import type { Editor } from '@tiptap/core'

export function useLLMRequest() {
  const editorStore = useEditorStore()
  const historyStore = useHistoryStore()
  const appStore = useAppStore()

  const submitEditRequest = async (instruction: string, editor?: any) => {
    if (!editorStore.currentHighlight) {
      return
    }

    try {
      editorStore.setRequesting(true)
      appStore.setLoading(true)
      appStore.clearError()

      const requestData: LLMEditRequest = {
        selectedText: editorStore.currentHighlight.selectedText,
        markdownBlock: editorStore.currentHighlight.markdownBlock,
        fullMarkdown: editorStore.currentHighlight.fullMarkdown,
        instruction,
      }

      const response = await llmEditRequest(requestData)

      if (response.success) {
        // 更新文档内容
        const highlight = editorStore.currentHighlight
        let updatedContent = editorStore.fullMarkdown

        if (editor && highlight && highlight.startIndex !== -1) {
          // 使用 TipTap 的 API 进行精确替换
          // 避免链式调用可能出现的问题，使用单独的调用
          try {
            // 方法1：使用 insertContentAt 的范围参数形式（推荐）
            editor.commands.insertContentAt(
              { from: highlight.startIndex, to: highlight.endIndex },
              response.updatedBlock,
            )

            // 执行聚焦操作
            editor.commands.focus()

            // 使用编辑器的内容更新 store
            updatedContent = editor.getHTML()
          } catch (error) {
            console.error('使用 insertContentAt 替换失败，尝试降级方案:', error)

            // 降级方案：如果 insertContentAt 失败，使用字符串替换
            updatedContent =
              updatedContent.substring(0, highlight.startIndex) +
              response.updatedBlock +
              updatedContent.substring(highlight.endIndex)
          }
        } else if (highlight && highlight.startIndex !== -1) {
          // 使用下标进行精确替换
          updatedContent =
            updatedContent.substring(0, highlight.startIndex) +
            response.updatedBlock +
            updatedContent.substring(highlight.endIndex)
        } else {
          // 降级方案：如果下标计算失败，使用原始的替换方法
          updatedContent = editorStore.fullMarkdown.replace(
            editorStore.currentHighlight.markdownBlock,
            response.updatedBlock,
          )
        }

        // 生成历史记录ID
        const historyId = `history-${Date.now()}`

        // 添加版本历史
        editorStore.addVersion(updatedContent, historyId)

        // 添加编辑历史记录
        historyStore.addHistoryItem({
          id: historyId,
          timestamp: Date.now(),
          selectedText: editorStore.currentHighlight.selectedText,
          instruction,
          resultPreview:
            response.updatedBlock.substring(0, 100) +
            (response.updatedBlock.length > 100 ? '...' : ''),
          resultFull: response.updatedBlock,
          versionNumber: editorStore.versions.length,
        })

        // 更新编辑器内容
        editorStore.setContent(updatedContent)
      } else {
        appStore.setError(response.error || '请求失败，请重试')
      }
    } catch (error) {
      appStore.setError('网络错误，请检查网络连接')
      console.error('LLM请求失败:', error)
    } finally {
      editorStore.setRequesting(false)
      appStore.setLoading(false)
    }
  }

  return {
    submitEditRequest,
  }
}
