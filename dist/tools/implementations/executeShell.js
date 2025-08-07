"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExecuteShellTool = void 0;
const kilo_api_1 = require("../../kilo_api");
const settings_1 = require("../../config/settings"); // 导入配置文件
class ExecuteShellTool {
    constructor() {
        this.name = "kilo.executeShell";
        this.description = "Executes a sandboxed shell command. Use for tasks like running tests or listing files. Dangerous commands are blocked.";
    }
    async execute(input) {
        const { command } = input;
        if (!command || typeof command !== 'string') {
            return {
                success: false,
                error: "Input error: 'command' is a required string parameter."
            };
        }
        // **核心安全校验**：检查命令是否在黑名单中
        const commandStart = command.trim().split(' ')[0];
        if (settings_1.settings.security.shellExecutionBlacklist.includes(commandStart)) {
            const errorMsg = `Security Alert: Execution of command "${commandStart}" is blocked by the security policy.`;
            console.error(`[ExecuteShellTool] ${errorMsg}`);
            return { success: false, error: errorMsg };
        }
        try {
            console.log(`[ExecuteShellTool] Executing command: "${command}"`);
            const { stdout, stderr } = await kilo_api_1.kilo.executeShell(command);
            return {
                success: true,
                data: { stdout, stderr }
            };
        }
        catch (error) {
            console.error(`[ExecuteShellTool] Error executing command "${command}":`, error);
            return {
                success: false,
                error: `Command execution failed: ${error.message}`
            };
        }
    }
}
exports.ExecuteShellTool = ExecuteShellTool;
//# sourceMappingURL=executeShell.js.map