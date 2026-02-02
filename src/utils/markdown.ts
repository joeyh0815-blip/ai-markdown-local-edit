import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';

/**
 * 解析Markdown文本为AST
 */
export async function parseMarkdown(markdown: string) {
  const processor = unified().use(remarkParse);
  return processor.parse(markdown);
}

/**
 * 将AST转换为Markdown文本
 */
export async function stringifyMarkdown(tree: any) {
  const processor = unified().use(remarkStringify);
  return processor.stringify(tree);
}

/**
 * 提取Markdown文档中的块
 */
export function extractBlocks(markdown: string): string[] {
  // 简单实现：按空行分割
  return markdown.split(/\n\s*\n/).filter(block => block.trim());
}

/**
 * 生成唯一的块ID
 */
export function generateBlockId(): string {
  return `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 替换文档中的指定块
 */
export function replaceBlock(fullMarkdown: string, oldBlock: string, newBlock: string): string {
  return fullMarkdown.replace(oldBlock, newBlock);
}
