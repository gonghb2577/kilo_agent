"use strict";
// engine/state_manager.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.StateManager = void 0;
class StateManager {
    constructor() {
        this.tasks = new Map();
    }
    createTask(userRequest) {
        const taskId = `task_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        const initialState = {
            taskId,
            userRequest,
            conversationHistory: [],
        };
        this.tasks.set(taskId, initialState);
        return initialState;
    }
    getState(taskId) {
        return this.tasks.get(taskId);
    }
    addMessage(taskId, message) {
        const state = this.tasks.get(taskId);
        if (state) {
            state.conversationHistory.push(message);
            this.tasks.set(taskId, state);
        }
    }
    updateState(taskId, partialState) {
        const state = this.tasks.get(taskId);
        if (state) {
            const updatedState = { ...state, ...partialState };
            this.tasks.set(taskId, updatedState);
        }
    }
}
exports.StateManager = StateManager;
//# sourceMappingURL=state_manager.js.map