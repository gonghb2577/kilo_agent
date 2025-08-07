// engine/state_manager.ts

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_call_id?: string; 
};

export type ToolOutput = string | { [key: string]: any };

export interface State {
  taskId: string;
  userRequest: string;
  conversationHistory: ChatMessage[];
  status?: 'running' | 'completed' | 'failed' | 'approved';
  scratchpad?: { [key: string]: any };
}

// 为外部模块提供一个更明确的类型别名
export type TaskState = State;

export class StateManager {
  private tasks: Map<string, State> = new Map();

  createTask(userRequest: string): State {
    const taskId = `task_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const initialState: State = {
      taskId,
      userRequest,
      conversationHistory: [],
    };
    this.tasks.set(taskId, initialState);
    return initialState;
  }

  getState(taskId: string): State | undefined {
    return this.tasks.get(taskId);
  }

  addMessage(taskId: string, message: ChatMessage): void {
    const state = this.tasks.get(taskId);
    if (state) {
      state.conversationHistory.push(message);
      this.tasks.set(taskId, state);
    }
  }

  updateState(taskId: string, partialState: Partial<State>): void {
    const state = this.tasks.get(taskId);
    if (state) {
      const updatedState = { ...state, ...partialState };
      this.tasks.set(taskId, updatedState);
    }
  }
}