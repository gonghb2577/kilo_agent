"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextManager = void 0;
const steering_provider_1 = require("./providers/steering_provider");
const workspace_provider_1 = require("./providers/workspace_provider");
const multimodal_provider_1 = require("./providers/multimodal_provider");
class ContextManager {
    constructor() {
        this.steeringProvider = new steering_provider_1.SteeringProvider();
        this.workspaceProvider = new workspace_provider_1.WorkspaceProvider();
        this.multimodalProvider = new multimodal_provider_1.MultimodalProvider();
    }
    async buildInitialContext() {
        console.log("[ContextManager] Building initial context from all providers...");
        const settledResults = await Promise.allSettled([
            this.steeringProvider.getSteeringContext(),
            this.workspaceProvider.getWorkspaceContext(),
            this.multimodalProvider.getGitDiffContext()
        ]);
        const getResult = (result, providerName) => {
            if (result.status === 'fulfilled') {
                return result.value;
            }
            else {
                console.error(`[ContextManager] Provider '${providerName}' failed:`, result.reason);
                return `Error building ${providerName}: ${result.reason.message || 'Unknown error'}`;
            }
        };
        const context = {
            steering_context: getResult(settledResults[0], 'SteeringProvider'),
            workspace_context: getResult(settledResults[1], 'WorkspaceProvider'),
            multimodal_context: getResult(settledResults[2], 'MultimodalProvider')
        };
        console.log("[ContextManager] Successfully built context from all providers.");
        return context;
    }
}
exports.ContextManager = ContextManager;
//# sourceMappingURL=context_manager.js.map