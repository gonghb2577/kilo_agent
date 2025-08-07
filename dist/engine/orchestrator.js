"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Orchestrator = void 0;
class Orchestrator {
    /**
     * 采用依赖注入模式。
     * Orchestrator不再自己创建服务，而是接收由上层(main.ts)创建的实例。
     * 这使得我们可以轻松地在测试中换入模拟服务。
     */
    constructor(stateManager, llmService, promptEngine, contextManager, toolRegistry, specPlanner, agentExecutor) {
        this.stateManager = stateManager;
        this.llmService = llmService;
        this.promptEngine = promptEngine;
        this.contextManager = contextManager;
        this.toolRegistry = toolRegistry;
        this.specPlanner = specPlanner;
        this.agentExecutor = agentExecutor;
    }
    async startNewTask(userRequest) {
        const taskState = this.stateManager.createTask(userRequest);
        console.log(`[Orchestrator] Starting task ${taskState.taskId} for: "${userRequest}"`);
        // 异步“触发并忘记”地运行任务，这样不会阻塞UI主线程。
        // 使用catch来捕获这个异步流程中任何未被处理的顶层异常。
        this.run(taskState.taskId).catch(error => {
            console.error(`[Orchestrator] Unhandled exception in task ${taskState.taskId}:`, error);
            this.stateManager.updateState(taskState.taskId, { status: 'failed' });
        });
    }
    async run(taskId) {
        const state = this.stateManager.getState(taskId);
        if (!state) {
            console.error(`[Orchestrator] Cannot run task. State for ${taskId} not found.`);
            return;
        }
        try {
            const initialContext = await this.contextManager.buildInitialContext();
            const toolDescriptions = this.toolRegistry.getToolDescriptions();
            const systemPrompt = await this.promptEngine.get('mastermind/system', {
                ...initialContext,
                tool_descriptions: toolDescriptions
            });
            this.stateManager.addMessage(taskId, { role: 'system', content: systemPrompt });
            this.stateManager.addMessage(taskId, { role: 'user', content: state.userRequest });
            console.log(`[Orchestrator] Task ${taskId}: Entering planning phase.`);
            const isPlanApproved = await this.specPlanner.run(state);
            if (!isPlanApproved) {
                console.log(`[Orchestrator] Plan for task ${taskId} was not approved. Task aborted.`);
                this.stateManager.updateState(taskId, { status: 'failed' });
                return;
            }
            console.log(`[Orchestrator] Task ${taskId}: Plan approved. Handing off to AgentExecutor.`);
            await this.agentExecutor.run(state);
            console.log(`[Orchestrator] Task ${taskId} has finished its run cycle.`);
        }
        catch (error) {
            console.error(`[Orchestrator] A critical error occurred while running task ${taskId}:`, error);
            this.stateManager.updateState(taskId, { status: 'failed' });
        }
    }
}
exports.Orchestrator = Orchestrator;
//# sourceMappingURL=orchestrator.js.map