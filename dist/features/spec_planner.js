"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpecPlanner = void 0;
class SpecPlanner {
    constructor(llmService, promptEngine, contextManager, stateManager) {
        this.llmService = llmService;
        this.promptEngine = promptEngine;
        this.contextManager = contextManager;
        this.stateManager = stateManager;
    }
    async run(state) {
        console.log(`[SpecPlanner] Generating plan for task ${state.taskId}...`);
        let attempts = 0;
        const maxAttempts = 2; // 最多尝试2次（1次正常 + 1次修正）
        while (attempts < maxAttempts) {
            const response = await this.llmService.chat(state.conversationHistory);
            if (!response.success || !response.content) {
                console.error("[SpecPlanner] Failed to get a valid response from LLM.");
                return false;
            }
            this.stateManager.addMessage(state.taskId, { role: 'assistant', content: response.content });
            const planJson = this.parsePlan(response.content);
            if (planJson) {
                this.stateManager.updateState(state.taskId, {
                    scratchpad: { ...state.scratchpad, plan: planJson }
                });
                console.log("[SpecPlanner] Plan generated and stored successfully.");
                // 暂时自动批准
                return true;
            }
            // 如果解析失败，进入修正流程
            attempts++;
            if (attempts < maxAttempts) {
                console.warn("[SpecPlanner] Failed to parse plan JSON. Requesting correction...");
                const correctionRequest = "Your previous response did not contain a valid JSON task plan inside a ```json block. Please correct your response and provide ONLY the JSON object containing the 'tasks' array.";
                this.stateManager.addMessage(state.taskId, { role: 'user', content: correctionRequest });
            }
        }
        console.error("[SpecPlanner] Failed to generate a valid plan after multiple attempts.");
        return false;
    }
    parsePlan(responseText) {
        const jsonBlockRegex = /```json\n([\s\S]*?)\n```/;
        const match = responseText.match(jsonBlockRegex);
        if (match && match[1]) {
            try {
                return JSON.parse(match[1]);
            }
            catch (error) {
                console.error("[SpecPlanner] Error parsing plan JSON:", error);
                return null;
            }
        }
        return null;
    }
}
exports.SpecPlanner = SpecPlanner;
//# sourceMappingURL=spec_planner.js.map