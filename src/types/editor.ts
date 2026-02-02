/**
 * 文本选区信息
 */
export interface TextHighlight {
  /** 选中的纯文本内容 */
  selectedText: string;
  /** 选区所在的完整 Markdown 块 */
  markdownBlock: string;
  /** 块的唯一标识符（用于精确替换） */
  blockId: string;
  /** 当前完整文档内容 */
  fullMarkdown: string;
  /** 选区在文档中的起始字符索引 */
  startIndex: number;
  /** 选区在文档中的结束字符索引 */
  endIndex: number;
}

/**
 * 选区输入框位置
 */
export interface SelectionBoxPosition {
  top: number;
  left: number;
  visible: boolean;
}

/**
 * 文档版本
 */
export interface DocumentVersion {
  /** 版本号（从 1 开始递增） */
  version: number;
  /** 该版本的完整 Markdown 内容 */
  content: string;
  /** 时间戳 */
  timestamp: number;
  /** 关联的历史记录 ID（如果有） */
  historyId?: string;
}

/**
 * 编辑历史记录
 */
export interface EditHistoryItem {
  /** 唯一标识符 */
  id: string;
  /** 时间戳 */
  timestamp: number;
  /** 用户选中的原文 */
  selectedText: string;
  /** 用户输入的指令 */
  instruction: string;
  /** LLM 返回的结果（简短预览） */
  resultPreview: string;
  /** LLM 返回的完整结果 */
  resultFull: string;
  /** 关联的版本号 */
  versionNumber: number;
}
