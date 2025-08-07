"use strict";
// features/agent_executor.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentExecutor = void 0;
class AgentExecutor {
    constructor(stateManager, llmService, promptEngine, toolRegistry) {
        this.stateManager = stateManager;
        this.llmService = llmService;
        this.promptEngine = promptEngine;
        this.toolRegistry = toolRegistry;
    }
    async run(state) {
        console.log(`[AgentExecutor] Starting execution loop for task: ${state.taskId}`);
        const maxSteps = 10; // 防止无限循环
        for (let i = 0; i < maxSteps; i++) {
            console.log(`[AgentExecutor] Step ${i + 1}/${maxSteps}`);
            const currentState = this.stateManager.getState(state.taskId);
            if (!currentState) {
                console.error(`[AgentExecutor] State for task ${state.taskId} disappeared. Aborting.`);
                return;
            }
            const intent = await this.step(currentState);
            // 如果LLM没有返回工具调用，或者返回了一个明确的“完成”信号，则可以结束循环
            if (!intent || intent.toolName === 'task_completed') {
                console.log(`[AgentExecutor] Execution loop finished for task ${state.taskId}.`);
                this.stateManager.updateState(state.taskId, { status: 'completed' });
                return;
            }
        }
        console.warn(`[AgentExecutor] Task ${state.taskId} reached max steps limit. Finishing.`);
        this.stateManager.updateState(state.taskId, { status: 'completed' });
    }
    async step(state) {
        const prompt = `Current task: ${state.userRequest}. What is the next step?`;
        this.stateManager.addMessage(state.taskId, { role: 'user', content: prompt });
        const response = await this.llmService.chat(state.conversationHistory);
        if (response.content) {
            this.stateManager.addMessage(state.taskId, { role: 'assistant', content: response.content });
            const intent = this.parseIntent(response.content);
            if (intent) {
                await this.executeTool(intent, state);
            }
            return intent;
        }
        return null;
    }
    parseIntent(responseContent) {
        const toolMatch = responseContent.match(/<tool_code>(\w+)\((.*)\)<\/tool_code>/s);
        if (toolMatch && toolMatch[1] && toolMatch[2] !== undefined) {
            return {
                toolName: toolMatch[1],
                toolInput: toolMatch[2],
                thought: 'Found a tool to execute.',
            };
        }
        return null;
    }
    async executeTool(intent, state) {
        const result = await this.toolRegistry.execute(intent.toolName, intent.toolInput);
        const resultMessage = {
            role: 'tool',
            content: typeof result === 'string' ? result : JSON.stringify(result),
            tool_call_id: intent.toolName
        };
        this.stateManager.addMessage(state.taskId, resultMessage);
    }
}
exports.AgentExecutor = AgentExecutor;
//# sourceMappingURL=agent_executor.js.map