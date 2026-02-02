export interface LLMEditRequest {
  selectedText: string;
  markdownBlock: string;
  fullMarkdown: string;
  instruction: string;
}

export interface LLMEditResponse {
  success: boolean;
  updatedBlock: string;
  error?: string;
}
