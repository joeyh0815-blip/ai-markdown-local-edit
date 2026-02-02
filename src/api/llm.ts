import axios from 'axios';
import type { LLMEditRequest, LLMEditResponse } from '@/types/api';

// 创建axios实例
const api = axios.create({
  baseURL: '/api', // 实际项目中需要配置正确的API基础路径
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * 发送LLM编辑请求
 */
export async function llmEditRequest(requestData: LLMEditRequest): Promise<LLMEditResponse> {
  try {
    // 实际项目中这里会发送真实的API请求
    // const response = await api.post<LLMEditResponse>('/edit', requestData);
    // return response.data;

    // 模拟API响应
    console.log('发送LLM编辑请求:', requestData);
    
    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 模拟响应
    return {
      success: true,
      updatedBlock: requestData.markdownBlock.replace(
        requestData.selectedText,
        `[修改后的内容: ${requestData.selectedText}]`
      ),
    };
  } catch (error) {
    console.error('LLM编辑请求失败:', error);
    return {
      success: false,
      updatedBlock: '',
      error: '请求失败，请重试',
    };
  }
}
