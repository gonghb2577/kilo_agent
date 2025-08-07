import { SteeringProvider } from './providers/steering_provider';
import { WorkspaceProvider } from './providers/workspace_provider';
import { MultimodalProvider } from './providers/multimodal_provider';

export interface AgentContext {
    steering_context: string;
    workspace_context: string;
    multimodal_context: string; 
}

export class ContextManager {
    private readonly steeringProvider: SteeringProvider;
    private readonly workspaceProvider: WorkspaceProvider;
    private readonly multimodalProvider: MultimodalProvider;

    constructor() {
        this.steeringProvider = new SteeringProvider();
        this.workspaceProvider = new WorkspaceProvider();
        this.multimodalProvider = new MultimodalProvider();
    }

    public async buildInitialContext(): Promise<AgentContext> {
        console.log("[ContextManager] Building initial context from all providers...");

        const settledResults = await Promise.allSettled([
            this.steeringProvider.getSteeringContext(),
            this.workspaceProvider.getWorkspaceContext(),
            this.multimodalProvider.getGitDiffContext()
        ]);

        const getResult = (result: PromiseSettledResult<string>, providerName: string): string => {
            if (result.status === 'fulfilled') {
                return result.value;
            } else {
                console.error(`[ContextManager] Provider '${providerName}' failed:`, result.reason);
                return `Error building ${providerName}: ${result.reason.message || 'Unknown error'}`;
            }
        };

        const context: AgentContext = {
            steering_context: getResult(settledResults[0], 'SteeringProvider'),
            workspace_context: getResult(settledResults[1], 'WorkspaceProvider'),
            multimodal_context: getResult(settledResults[2], 'MultimodalProvider')
        };
        
        console.log("[ContextManager] Successfully built context from all providers.");
        return context;
    }
}