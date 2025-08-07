import { ITool, ToolInput, ToolOutput } from '../tool_interface';
import { kilo } from '../../kilo_api';
import { settings } from '../../config/settings'; // 导入配置文件

export class ExecuteShellTool implements ITool {
    public readonly name = "kilo.executeShell";
    public readonly description = "Executes a sandboxed shell command. Use for tasks like running tests or listing files. Dangerous commands are blocked.";

    public async execute(input: ToolInput): Promise<ToolOutput> {
        const { command } = input;

        if (!command || typeof command !== 'string') {
            return {
                success: false,
                error: "Input error: 'command' is a required string parameter."
            };
        }

        // **核心安全校验**：检查命令是否在黑名单中
        const commandStart = command.trim().split(' ')[0];
        if (settings.security.shellExecutionBlacklist.includes(commandStart)) {
            const errorMsg = `Security Alert: Execution of command "${commandStart}" is blocked by the security policy.`;
            console.error(`[ExecuteShellTool] ${errorMsg}`);
            return { success: false, error: errorMsg };
        }

        try {
            console.log(`[ExecuteShellTool] Executing command: "${command}"`);
            const { stdout, stderr } = await kilo.executeShell(command);
            return {
                success: true,
                data: { stdout, stderr }
            };
        } catch (error: any) {
            console.error(`[ExecuteShellTool] Error executing command "${command}":`, error);
            return {
                success: false,
                error: `Command execution failed: ${error.message}`
            };
        }
    }
}