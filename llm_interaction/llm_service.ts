import { settings } from '../config/settings';
import { ChatMessage, LLMResponse } from '../types'; // 从共享文件中导入类型

type SupportedModels = 'claude-3-opus' | 'gpt-4o' | 'gemini-2.5-pro';

export class LLMService {
    private currentModel: SupportedModels;
    private apiKey: string;

    constructor() {
        this.currentModel = settings.llm.defaultModel as SupportedModels;
        this.apiKey = this.getApiKeyForModel(this.currentModel);
    }

    public setModel(model: SupportedModels): void {
        if (!settings.llm.availableModels.includes(model)) {
            throw new Error(`Model ${model} is not available in settings.json.`);
        }
        this.currentModel = model;
        this.apiKey = this.getApiKeyForModel(model);
        console.log(`[LLMService] Switched model to: ${this.currentModel}`);
    }

    private getApiKeyForModel(model: SupportedModels): string {
        switch (model) {
            case 'claude-3-opus':
                return settings.llm.credentials.anthropicApiKey;
            case 'gpt-4o':
                return settings.llm.credentials.openaiApiKey;
            case 'gemini-2.5-pro':
                return settings.llm.credentials.googleApiKey;
            default:
                throw new Error(`No API key found for model: ${model}`);
        }
    }

    public async chat(messages: ChatMessage[]): Promise<LLMResponse> {
        if (!this.apiKey || this.apiKey.includes('YOUR_')) {
            const errorMsg = `API key for ${this.currentModel} is not configured.`;
            console.error(`[LLMService] ${errorMsg}`);
            return { success: false, error: errorMsg };
        }

        console.log(`[LLMService] Sending chat request to ${this.currentModel}...`);

        try {
            // 根据当前模型选择对应的API调用逻辑
            switch (this.currentModel) {
                case 'claude-3-opus':
                    return await this.callClaudeAPI(messages);
                case 'gpt-4o':
                    return await this.callOpenAIAPI(messages);
                case 'gemini-2.5-pro':
                    return await this.callGoogleAPI(messages);
                default:
                    throw new Error(`API call logic for ${this.currentModel} is not implemented.`);
            }
        } catch (error: any) {
            console.error(`[LLMService] API call to ${this.currentModel} failed:`, error);
            return { success: false, error: error.message };
        }
    }

    // --- 以下是不同供应商API的模拟实现 ---

    private async callClaudeAPI(messages: ChatMessage[]): Promise<LLMResponse> {
        // 模拟 Anthropic API 调用
        // const apiUrl = "https://api.anthropic.com/v1/messages";
        // const body = { model: this.currentModel, messages: messages, max_tokens: 4096 };
        // const headers = { "x-api-key": this.apiKey, ... };
        // const response = await fetch(apiUrl, { method: 'POST', headers, body: JSON.stringify(body) });
        // const data = await response.json();
        // return { success: true, content: data.content[0].text };
        return this.mockSuccessResponse();
    }

    private async callOpenAIAPI(messages: ChatMessage[]): Promise<LLMResponse> {
        // 模拟 OpenAI API 调用
        // ...
        return this.mockSuccessResponse();
    }

    private async callGoogleAPI(messages: ChatMessage[]): Promise<LLMResponse> {
        // 模拟 Google Gemini API 调用
        // ...
        return this.mockSuccessResponse();
    }
    
    private async mockSuccessResponse(): Promise<LLMResponse> {
        await new Promise(resolve => setTimeout(resolve, 500));
        const mockContent = `\n\`\`\`json\n{\n  "tool_name": "kilo.search",\n  "tool_input": {\n    "query": "user permissions"\n  }\n}\n\`\`\``;
        return { success: true, content: mockContent };
    }
}