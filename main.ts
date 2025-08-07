// 导入所有核心服务和功能模块
import { Orchestrator } from './engine/orchestrator';
import { StateManager } from './engine/state_manager';
import { LLMService } from './llm_interaction/llm_service';
import { PromptEngine } from './llm_interaction/prompt_engine';
import { ContextManager } from './context_management/context_manager';
import { ToolRegistry } from './tools/tool_registry';
import { SpecPlanner } from './features/spec_planner';
import { AgentExecutor } from './features/agent_executor';
import { HookService } from './features/hook_service';
import { ViewProvider, UIMessenger } from './ui/view_provider';
import { kilo } from './kilo_api';

/**
 * KiloAgent是整个AI功能的主类，负责在插件激活时
 * 初始化所有服务、注册命令和启动事件监听器。
 */
import { ExtensionContext } from 'vscode';

export class KiloAgent {
    private readonly orchestrator: Orchestrator;
    private readonly viewProvider: ViewProvider;
    private readonly hookService: HookService;

    constructor(context: ExtensionContext) {
        console.log("Kilo-Agent is activating...");

        // 1. 在顶层(main)一次性创建所有独立的服务实例
        const stateManager = new StateManager();
        const llmService = new LLMService();
        const promptEngine = new PromptEngine();
        const contextManager = new ContextManager();
        const toolRegistry = new ToolRegistry();

        // 2. 创建依赖于底层服务的功能模块实例
        const specPlanner = new SpecPlanner(llmService, promptEngine, contextManager, stateManager);
        const agentExecutor = new AgentExecutor(stateManager, llmService, promptEngine, toolRegistry);
        
        // 3. 将所有服务实例作为依赖，注入到Orchestrator中
        this.orchestrator = new Orchestrator(
            stateManager,
            llmService,
            promptEngine,
            contextManager,
            toolRegistry,
            specPlanner,
            agentExecutor
        );
        
        // 4. 初始化UI和Hooks，并注入它们需要的依赖
        this.viewProvider = new ViewProvider(context.extensionUri);
        this.hookService = new HookService(agentExecutor, stateManager); // 传递所有必需的参数
        
        // 5. 启动服务
        this.registerCommands();
        this.hookService.initializeListeners();
        this.redirectConsoleLogToView();

        console.log("Kilo-Agent has been activated successfully.");
    }

    /**
     * 注册所有对用户可见的命令。
     */
    private registerCommands(): void {
        const commandId = 'kilo-agent.startNewTask';

        const commandHandler = async () => {
            try {
                // 假设 kilo.ui 存在并提供 showInputBox 方法
                const userRequest = await kilo.ui.showInputBox({
                    placeHolder: "Example: Create a new service for user management.",
                    prompt: "Describe the task you want me to perform.",
                    ignoreFocusOut: true,
                });

                if (userRequest && userRequest.trim() !== '') {
                    this.viewProvider.show();
                    this.orchestrator.startNewTask(userRequest);
                }
            } catch (error) {
                console.error("Failed to execute command 'startNewTask':", error);
                // 假设 kilo.ui 存在并提供 showErrorMessage 方法
                kilo.ui.showErrorMessage("Kilo-Agent failed to start the task.");
            }
        };

        // 假设 kilo.commands 存在并提供 registerCommand 方法
        kilo.commands.registerCommand(commandId, commandHandler);
        console.log(`[Main] Command "${commandId}" is registered.`);
    }

    /**
     * 将console.log的输出重定向一份到UI视图，方便用户查看实时日志。
     */
    private redirectConsoleLogToView(): void {
        const originalLog = console.log;
        const originalError = console.error;

        console.log = (...args: any[]) => {
            originalLog.apply(console, args);
            const message = args.map(arg => String(arg)).join(' ');
            UIMessenger.postMessage(`[LOG] ${message}`);
        };
        
        console.error = (...args: any[]) => {
            originalError.apply(console, args);
            const message = args.map(arg => String(arg)).join(' ');
            UIMessenger.postMessage(`[ERROR] ${message}`);
        };
    }
}

/**
 * 这是Kilo Code插件平台的官方激活入口点。
 */
export function activate(context: ExtensionContext) {
    try {
        const kiloAgentInstance = new KiloAgent(context);
        return {
            kiloAgent: kiloAgentInstance
        };
    } catch (error) {
        console.error("Failed to activate Kilo-Agent:", error);
    }
}

/**
 * 这是Kilo Code插件平台的官方停用入口点。
 */
export function deactivate() {
    console.log("Kilo-Agent is deactivating.");
}