import { Orchestrator } from '../engine/orchestrator';
import { AgentExecutor } from './agent_executor'; // 直接依赖AgentExecutor
import { StateManager } from '../engine/state_manager'; // 依赖StateManager来创建临时任务
import { kilo } from '../kilo_api';

export class HookService {
    private readonly agentExecutor: AgentExecutor;
    private readonly stateManager: StateManager;
    private isEnabled: boolean;

    constructor(agentExecutor: AgentExecutor, stateManager: StateManager) {
        this.agentExecutor = agentExecutor;
        this.stateManager = stateManager;
        this.isEnabled = true; // 应从配置读取
    }

    public initializeListeners(): void {
        if (!this.isEnabled) {
            console.log('[HookService] Hooks are disabled.');
            return;
        }
        this.setupOnSaveListener();
        console.log('[HookService] Event listeners initialized.');
    }

    private setupOnSaveListener(): void {
        kilo.events.onDidSaveFile((document) => {
            const filePath = document.filePath;
            if (filePath.endsWith('.py')) {
                console.log(`[HookService] onSave hook triggered for: ${filePath}`);
                
                const hookRequest = `A Python file was just saved at '${filePath}'. Your task is to ensure all functions in this file have Google-style docstrings. Read the file, identify any function missing a docstring, and then use the writeFile tool to add it.`;

                // 创建一个临时的、一次性的任务状态
                const hookTaskState = this.stateManager.createTask(hookRequest);
                
                // **核心变更**: 为这个Hook任务手动创建一个单步计划
                const singleTaskPlan = {
                    tasks: [{ description: hookRequest }]
                };
                this.stateManager.updateState(hookTaskState.taskId, {
                    scratchpad: { plan: singleTaskPlan }
                });

                // **直接调用AgentExecutor**，绕过重量级的SpecPlanner
                console.log(`[HookService] Bypassing planner, directly calling AgentExecutor for task ${hookTaskState.taskId}`);
                this.agentExecutor.run(hookTaskState).catch(error => {
                    console.error(`[HookService] Hook task ${hookTaskState.taskId} failed:`, error);
                });
            }
        });
    }
}