"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KiloAgent = void 0;
exports.activate = activate;
exports.deactivate = deactivate;
// 导入所有核心服务和功能模块
const orchestrator_1 = require("./engine/orchestrator");
const state_manager_1 = require("./engine/state_manager");
const llm_service_1 = require("./llm_interaction/llm_service");
const prompt_engine_1 = require("./llm_interaction/prompt_engine");
const context_manager_1 = require("./context_management/context_manager");
const tool_registry_1 = require("./tools/tool_registry");
const spec_planner_1 = require("./features/spec_planner");
const agent_executor_1 = require("./features/agent_executor");
const hook_service_1 = require("./features/hook_service");
const view_provider_1 = require("./ui/view_provider");
const kilo_api_1 = require("./kilo_api");
class KiloAgent {
    constructor(context) {
        console.log("Kilo-Agent is activating...");
        // 1. 在顶层(main)一次性创建所有独立的服务实例
        const stateManager = new state_manager_1.StateManager();
        const llmService = new llm_service_1.LLMService();
        const promptEngine = new prompt_engine_1.PromptEngine();
        const contextManager = new context_manager_1.ContextManager();
        const toolRegistry = new tool_registry_1.ToolRegistry();
        // 2. 创建依赖于底层服务的功能模块实例
        const specPlanner = new spec_planner_1.SpecPlanner(llmService, promptEngine, contextManager, stateManager);
        const agentExecutor = new agent_executor_1.AgentExecutor(stateManager, llmService, promptEngine, toolRegistry);
        // 3. 将所有服务实例作为依赖，注入到Orchestrator中
        this.orchestrator = new orchestrator_1.Orchestrator(stateManager, llmService, promptEngine, contextManager, toolRegistry, specPlanner, agentExecutor);
        // 4. 初始化UI和Hooks，并注入它们需要的依赖
        this.viewProvider = new view_provider_1.ViewProvider(context.extensionUri);
        this.hookService = new hook_service_1.HookService(agentExecutor, stateManager); // 传递所有必需的参数
        // 5. 启动服务
        this.registerCommands();
        this.hookService.initializeListeners();
        this.redirectConsoleLogToView();
        console.log("Kilo-Agent has been activated successfully.");
    }
    /**
     * 注册所有对用户可见的命令。
     */
    registerCommands() {
        const commandId = 'kilo-agent.startNewTask';
        const commandHandler = async () => {
            try {
                // 假设 kilo.ui 存在并提供 showInputBox 方法
                const userRequest = await kilo_api_1.kilo.ui.showInputBox({
                    placeHolder: "Example: Create a new service for user management.",
                    prompt: "Describe the task you want me to perform.",
                    ignoreFocusOut: true,
                });
                if (userRequest && userRequest.trim() !== '') {
                    this.viewProvider.show();
                    this.orchestrator.startNewTask(userRequest);
                }
            }
            catch (error) {
                console.error("Failed to execute command 'startNewTask':", error);
                // 假设 kilo.ui 存在并提供 showErrorMessage 方法
                kilo_api_1.kilo.ui.showErrorMessage("Kilo-Agent failed to start the task.");
            }
        };
        // 假设 kilo.commands 存在并提供 registerCommand 方法
        kilo_api_1.kilo.commands.registerCommand(commandId, commandHandler);
        console.log(`[Main] Command "${commandId}" is registered.`);
    }
    /**
     * 将console.log的输出重定向一份到UI视图，方便用户查看实时日志。
     */
    redirectConsoleLogToView() {
        const originalLog = console.log;
        const originalError = console.error;
        console.log = (...args) => {
            originalLog.apply(console, args);
            const message = args.map(arg => String(arg)).join(' ');
            view_provider_1.UIMessenger.postMessage(`[LOG] ${message}`);
        };
        console.error = (...args) => {
            originalError.apply(console, args);
            const message = args.map(arg => String(arg)).join(' ');
            view_provider_1.UIMessenger.postMessage(`[ERROR] ${message}`);
        };
    }
}
exports.KiloAgent = KiloAgent;
/**
 * 这是Kilo Code插件平台的官方激活入口点。
 */
function activate(context) {
    try {
        const kiloAgentInstance = new KiloAgent(context);
        return {
            kiloAgent: kiloAgentInstance
        };
    }
    catch (error) {
        console.error("Failed to activate Kilo-Agent:", error);
    }
}
/**
 * 这是Kilo Code插件平台的官方停用入口点。
 */
function deactivate() {
    console.log("Kilo-Agent is deactivating.");
}
//# sourceMappingURL=main.js.map