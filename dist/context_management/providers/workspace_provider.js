"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspaceProvider = void 0;
const kilo_api_1 = require("../../kilo_api");
class WorkspaceProvider {
    async getWorkspaceContext() {
        console.log('[WorkspaceProvider] Getting workspace file tree...');
        // 使用内置的 process.platform 替代导入 'os' 模块，更高效
        const command = process.platform === 'win32' ? 'dir /s /b' : 'ls -R';
        let context = "### Workspace File Tree\n";
        try {
            const { stdout, stderr } = await kilo_api_1.kilo.executeShell(command);
            if (stderr && !stderr.includes("File Not Found")) { // Windows `dir` might return stderr for empty folders
                console.warn(`[WorkspaceProvider] Command '${command}' produced an error:`, stderr);
            }
            if (!stdout) {
                context += "Could not determine file structure or workspace is empty.\n";
            }
            else {
                context += `\`\`\`\n${stdout.trim()}\n\`\`\`\n`;
            }
        }
        catch (error) {
            console.error('[WorkspaceProvider] Failed to get workspace context:', error);
            context += `Error getting file structure: ${error.message}\n`;
        }
        return context;
    }
}
exports.WorkspaceProvider = WorkspaceProvider;
//# sourceMappingURL=workspace_provider.js.map