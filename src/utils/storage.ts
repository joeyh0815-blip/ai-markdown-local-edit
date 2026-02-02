/**
 * 本地存储键名
 */
const STORAGE_KEYS = {
  DOCUMENT_CONTENT: 'markdown-editor-content',
  VERSION_HISTORY: 'markdown-editor-versions',
  EDIT_HISTORY: 'markdown-editor-history',
};

/**
 * 保存数据到本地存储
 */
export function saveToStorage(key: string, data: any) {
  try {
    const serializedData = JSON.stringify(data);
    localStorage.setItem(key, serializedData);
    return true;
  } catch (error) {
    console.error('保存到本地存储失败:', error);
    return false;
  }
}

/**
 * 从本地存储加载数据
 */
export function loadFromStorage(key: string) {
  try {
    const serializedData = localStorage.getItem(key);
    if (serializedData === null) {
      return null;
    }
    return JSON.parse(serializedData);
  } catch (error) {
    console.error('从本地存储加载失败:', error);
    return null;
  }
}

/**
 * 从本地存储删除数据
 */
export function removeFromStorage(key: string) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error('从本地存储删除失败:', error);
    return false;
  }
}

/**
 * 清空所有本地存储数据
 */
export function clearStorage() {
  try {
    localStorage.clear();
    return true;
  } catch (error) {
    console.error('清空本地存储失败:', error);
    return false;
  }
}

/**
 * 保存文档内容到本地存储
 */
export function saveDocumentContent(content: string) {
  return saveToStorage(STORAGE_KEYS.DOCUMENT_CONTENT, content);
}

/**
 * 加载文档内容从本地存储
 */
export function loadDocumentContent() {
  return loadFromStorage(STORAGE_KEYS.DOCUMENT_CONTENT);
}

/**
 * 保存版本历史到本地存储
 */
export function saveVersionHistory(versions: any[]) {
  return saveToStorage(STORAGE_KEYS.VERSION_HISTORY, versions);
}

/**
 * 加载版本历史从本地存储
 */
export function loadVersionHistory() {
  return loadFromStorage(STORAGE_KEYS.VERSION_HISTORY) || [];
}

/**
 * 保存编辑历史到本地存储
 */
export function saveEditHistory(history: any[]) {
  return saveToStorage(STORAGE_KEYS.EDIT_HISTORY, history);
}

/**
 * 加载编辑历史从本地存储
 */
export function loadEditHistory() {
  return loadFromStorage(STORAGE_KEYS.EDIT_HISTORY) || [];
}
