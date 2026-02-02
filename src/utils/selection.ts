/**
 * 获取选区的边界矩形
 */
export function getSelectionRect(): DOMRect | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    return null;
  }

  const range = selection.getRangeAt(0);
  return range.getBoundingClientRect();
}

/**
 * 计算选区在编辑器中的相对位置
 */
export function getSelectionPosition(editorElement: HTMLElement): { top: number; left: number; width: number; height: number } | null {
  const rect = getSelectionRect();
  if (!rect) {
    return null;
  }

  const editorRect = editorElement.getBoundingClientRect();
  return {
    top: rect.top - editorRect.top,
    left: rect.left - editorRect.left,
    width: rect.width,
    height: rect.height,
  };
}

/**
 * 检查选区是否在指定元素内
 */
export function isSelectionInElement(element: HTMLElement): boolean {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    return false;
  }

  const range = selection.getRangeAt(0);
  const commonAncestor = range.commonAncestorContainer;
  return element.contains(commonAncestor);
}

/**
 * 获取选区内的文本
 */
export function getSelectedText(): string {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    return '';
  }
  return selection.toString();
}

/**
 * 清除选区
 */
export function clearSelection() {
  const selection = window.getSelection();
  if (selection) {
    selection.removeAllRanges();
  }
}
