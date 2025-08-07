/**
 * 定义了对话历史中单条消息的结构。
 */
export interface ChatMessage {
    role: 'system' | 'user' | 'assistant' | 'tool';
    content: string;
}

/**
 * 定义了LLMService返回的统一响应格式。
 */
export interface LLMResponse {
    success: boolean;
    content?: string;
    error?: string;
}