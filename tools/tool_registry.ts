import { ITool, ToolInput, ToolOutput } from './tool_interface';
import { ReadFileTool } from './implementations/readFile';
import { WriteFileTool } from './implementations/writeFile';
import { SearchTool } from './implementations/search';
import { ExecuteShellTool } from './implementations/executeShell';

export class ToolRegistry {
    private readonly tools: Map<string, ITool>;
    // **风险识别**：明确定义哪些工具是高风险的
    private readonly dangerousTools: Set<string> = new Set(['kilo.writeFile', 'kilo.executeShell']);

    constructor() {
        this.tools = new Map();
        this.registerDefaultTools();
    }

    private registerDefaultTools(): void {
        const defaultTools: ITool[] = [
            new ReadFileTool(),
            new WriteFileTool(),
            new SearchTool(),
            new ExecuteShellTool(),
        ];
        defaultTools.forEach(tool => this.register(tool));
        console.log(`[ToolRegistry] Registered ${this.tools.size} default tools.`);
    }

    public register(tool: ITool): void {
        this.tools.set(tool.name, tool);
    }

    public isDangerous(toolName: string): boolean {
        return this.dangerousTools.has(toolName);
    }

    public async execute(toolName: string, input: ToolInput): Promise<ToolOutput> {
        if (this.isDangerous(toolName)) {
            // 为Orchestrator提供了在执行前进行二次确认的机会
            console.warn(`[ToolRegistry] Executing DANGEROUS tool: ${toolName}`);
            // 在真实的UI流程中，可以在此处暂停，向用户弹窗确认
        }

        const tool = this.tools.get(toolName);
        if (!tool) {
            const errorMsg = `Tool "${toolName}" not found.`;
            console.error(`[ToolRegistry] ${errorMsg}`);
            return { success: false, error: errorMsg };
        }
        return tool.execute(input);
    }

    public getToolDescriptions(): string {
        let descriptions = "You have access to the following tools:\n\n";
        for (const tool of this.tools.values()) {
            descriptions += `Name: ${tool.name}\nDescription: ${tool.description}\n\n`;
        }
        return descriptions;
    }
}