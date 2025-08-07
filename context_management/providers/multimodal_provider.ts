import { kilo } from '../../kilo_api';

export class MultimodalProvider {
    public async getGitDiffContext(): Promise<string> {
        console.log('[MultimodalProvider] Getting git diff context...');
        let context = "### Git Diff Context (Staged Changes)\n";

        try {
            const { stdout, stderr } = await kilo.executeShell('git diff --staged');

            if (stderr) {
                console.warn('[MultimodalProvider] `git diff --staged` produced an error:', stderr);
            }

            if (!stdout.trim()) {
                context += "No staged changes detected.\n";
            } else {
                context += `\`\`\`diff\n${stdout.trim()}\n\`\`\`\n`;
            }
        } catch (error: any) {
            console.error('[MultimodalProvider] Failed to get git diff:', error);
            context += `Error getting git diff: ${error.message}\n`;
        }
        
        return context;
    }
}