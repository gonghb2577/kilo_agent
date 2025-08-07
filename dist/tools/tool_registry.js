"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToolRegistry = void 0;
const readFile_1 = require("./implementations/readFile");
const writeFile_1 = require("./implementations/writeFile");
const search_1 = require("./implementations/search");
const executeShell_1 = require("./implementations/executeShell");
class ToolRegistry {
    constructor() {
        // **风险识别**：明确定义哪些工具是高风险的
        this.dangerousTools = new Set(['kilo.writeFile', 'kilo.executeShell']);
        this.tools = new Map();
        this.registerDefaultTools();
    }
    registerDefaultTools() {
        const defaultTools = [
            new readFile_1.ReadFileTool(),
            new writeFile_1.WriteFileTool(),
            new search_1.SearchTool(),
            new executeShell_1.ExecuteShellTool(),
        ];
        defaultTools.forEach(tool => this.register(tool));
        console.log(`[ToolRegistry] Registered ${this.tools.size} default tools.`);
    }
    register(tool) {
        this.tools.set(tool.name, tool);
    }
    isDangerous(toolName) {
        return this.dangerousTools.has(toolName);
    }
    async execute(toolName, input) {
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
    getToolDescriptions() {
        let descriptions = "You have access to the following tools:\n\n";
        for (const tool of this.tools.values()) {
            descriptions += `Name: ${tool.name}\nDescription: ${tool.description}\n\n`;
        }
        return descriptions;
    }
}
exports.ToolRegistry = ToolRegistry;
//# sourceMappingURL=tool_registry.js.map