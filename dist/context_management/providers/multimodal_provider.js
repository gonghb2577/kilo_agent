"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MultimodalProvider = void 0;
const kilo_api_1 = require("../../kilo_api");
class MultimodalProvider {
    async getGitDiffContext() {
        console.log('[MultimodalProvider] Getting git diff context...');
        let context = "### Git Diff Context (Staged Changes)\n";
        try {
            const { stdout, stderr } = await kilo_api_1.kilo.executeShell('git diff --staged');
            if (stderr) {
                console.warn('[MultimodalProvider] `git diff --staged` produced an error:', stderr);
            }
            if (!stdout.trim()) {
                context += "No staged changes detected.\n";
            }
            else {
                context += `\`\`\`diff\n${stdout.trim()}\n\`\`\`\n`;
            }
        }
        catch (error) {
            console.error('[MultimodalProvider] Failed to get git diff:', error);
            context += `Error getting git diff: ${error.message}\n`;
        }
        return context;
    }
}
exports.MultimodalProvider = MultimodalProvider;
//# sourceMappingURL=multimodal_provider.js.map