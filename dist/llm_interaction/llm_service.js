"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LLMService = void 0;
const settings_1 = require("../config/settings");
class LLMService {
    constructor() {
        this.currentModel = settings_1.settings.llm.defaultModel;
        this.apiKey = this.getApiKeyForModel(this.currentModel);
    }
    setModel(model) {
        if (!settings_1.settings.llm.availableModels.includes(model)) {
            throw new Error(`Model ${model} is not available in settings.json.`);
        }
        this.currentModel = model;
        this.apiKey = this.getApiKeyForModel(model);
        console.log(`[LLMService] Switched model to: ${this.currentModel}`);
    }
    getApiKeyForModel(model) {
        switch (model) {
            case 'claude-3-opus':
                return settings_1.settings.llm.credentials.anthropicApiKey;
            case 'gpt-4o':
                return settings_1.settings.llm.credentials.openaiApiKey;
            case 'gemini-2.5-pro':
                return settings_1.settings.llm.credentials.googleApiKey;
            default:
                throw new Error(`No API key found for model: ${model}`);
        }
    }
    async chat(messages) {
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
        }
        catch (error) {
            console.error(`[LLMService] API call to ${this.currentModel} failed:`, error);
            return { success: false, error: error.message };
        }
    }
    // --- 以下是不同供应商API的模拟实现 ---
    async callClaudeAPI(messages) {
        // 模拟 Anthropic API 调用
        // const apiUrl = "https://api.anthropic.com/v1/messages";
        // const body = { model: this.currentModel, messages: messages, max_tokens: 4096 };
        // const headers = { "x-api-key": this.apiKey, ... };
        // const response = await fetch(apiUrl, { method: 'POST', headers, body: JSON.stringify(body) });
        // const data = await response.json();
        // return { success: true, content: data.content[0].text };
        return this.mockSuccessResponse();
    }
    async callOpenAIAPI(messages) {
        // 模拟 OpenAI API 调用
        // ...
        return this.mockSuccessResponse();
    }
    async callGoogleAPI(messages) {
        // 模拟 Google Gemini API 调用
        // ...
        return this.mockSuccessResponse();
    }
    async mockSuccessResponse() {
        await new Promise(resolve => setTimeout(resolve, 500));
        const mockContent = `\n\`\`\`json\n{\n  "tool_name": "kilo.search",\n  "tool_input": {\n    "query": "user permissions"\n  }\n}\n\`\`\``;
        return { success: true, content: mockContent };
    }
}
exports.LLMService = LLMService;
//# sourceMappingURL=llm_service.js.map