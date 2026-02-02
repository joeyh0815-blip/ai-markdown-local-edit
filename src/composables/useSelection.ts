import { ref, computed } from 'vue';
import { useEditorStore } from '@/stores/editor';
import type { TextHighlight, SelectionBoxPosition } from '@/types/editor';

export function useSelection() {
  const editorStore = useEditorStore();

  const currentHighlight = computed(() => editorStore.currentHighlight);
  const selectionBox = computed(() => editorStore.selectionBox);

  const setHighlight = (highlight: TextHighlight | null) => {
    editorStore.setHighlight(highlight);
  };

  const setSelectionBoxPosition = (position: Partial<SelectionBoxPosition>) => {
    editorStore.setSelectionBoxPosition(position);
  };

  const clearSelection = () => {
    editorStore.setHighlight(null);
    editorStore.setSelectionBoxPosition({ visible: false });
  };

  const getSelectionInfo = (): TextHighlight | null => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      return null;
    }

    const range = selection.getRangeAt(0);
    const selectedText = selection.toString();

    // 这里需要实现获取markdownBlock和blockId的逻辑
    // 暂时使用简化实现
    const markdownBlock = selectedText;
    const blockId = `block-${Date.now()}`;

    return {
      selectedText,
      markdownBlock,
      blockId,
      fullMarkdown: editorStore.fullMarkdown,
      startIndex: 0,
      endIndex: selectedText.length,
    };
  };

  return {
    currentHighlight,
    selectionBox,
    setHighlight,
    setSelectionBoxPosition,
    clearSelection,
    getSelectionInfo,
  };
}
