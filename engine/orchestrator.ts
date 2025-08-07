import { StateManager, TaskState } from './state_manager'; // 明确导入TaskState
import { LLMService } from '../llm_interaction/llm_service';
import { PromptEngine } from '../llm_interaction/prompt_engine';
import { ContextManager } from '../context_management/context_manager';
import { ToolRegistry } from '../tools/tool_registry';
import { SpecPlanner } from '../features/spec_planner';
import { AgentExecutor } from '../features/agent_executor';

export class Orchestrator {
    private readonly stateManager: StateManager;
    private readonly llmService: LLMService;
    private readonly promptEngine: PromptEngine;
    private readonly contextManager: ContextManager;
    private readonly toolRegistry: ToolRegistry;
    private readonly specPlanner: SpecPlanner;
    private readonly agentExecutor: AgentExecutor;

    /**
     * 采用依赖注入模式。
     * Orchestrator不再自己创建服务，而是接收由上层(main.ts)创建的实例。
     * 这使得我们可以轻松地在测试中换入模拟服务。
     */
    constructor(
        stateManager: StateManager,
        llmService: LLMService,
        promptEngine: PromptEngine,
        contextManager: ContextManager,
        toolRegistry: ToolRegistry,
        specPlanner: SpecPlanner,
        agentExecutor: AgentExecutor
    ) {
        this.stateManager = stateManager;
        this.llmService = llmService;
        this.promptEngine = promptEngine;
        this.contextManager = contextManager;
        this.toolRegistry = toolRegistry;
        this.specPlanner = specPlanner;
        this.agentExecutor = agentExecutor;
    }

    public async startNewTask(userRequest: string): Promise<void> {
        const taskState = this.stateManager.createTask(userRequest);
        console.log(`[Orchestrator] Starting task ${taskState.taskId} for: "${userRequest}"`);
        
        // 异步“触发并忘记”地运行任务，这样不会阻塞UI主线程。
        // 使用catch来捕获这个异步流程中任何未被处理的顶层异常。
        this.run(taskState.taskId).catch(error => {
            console.error(`[Orchestrator] Unhandled exception in task ${taskState.taskId}:`, error);
            this.stateManager.updateState(taskState.taskId, { status: 'failed' });
        });
    }

    private async run(taskId: string): Promise<void> {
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

        } catch (error) {
            console.error(`[Orchestrator] A critical error occurred while running task ${taskId}:`, error);
            this.stateManager.updateState(taskId, { status: 'failed' });
        }
    }
}