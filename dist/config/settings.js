"use strict";
// config/settings.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.settings = void 0;
/**
 * 应用程序的全局配置。
 */
exports.settings = {
    // LLM 相关配置
    llm: {
        // 默认使用的模型
        defaultModel: 'gpt-4o',
        // 所有可用的模型列表
        availableModels: ['gpt-4o', 'gpt-4-turbo', 'claude-3-opus-20240229'],
        // 存放不同供应商的 API Keys
        // 建议从环境变量加载
        credentials: {
            openaiApiKey: process.env.OPENAI_API_KEY || 'sk-YOUR_OPENAI_KEY',
            anthropicApiKey: process.env.ANTHROPIC_API_KEY || 'sk-YOUR_ANTHROPIC_KEY',
            googleApiKey: process.env.GOOGLE_API_KEY || 'YOUR_GOOGLE_KEY',
        }
    },
    // 安全相关的配置
    security: {
        // 禁止直接执行的 shell 命令列表
        shellExecutionBlacklist: [
            'rm', 'sudo', 'mv', 'cp', 'chmod', 'chown'
        ],
    },
};
//# sourceMappingURL=settings.js.map