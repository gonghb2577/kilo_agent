"use strict";
// kilo_api.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.kilo = void 0;
/**
 * 这是提供给 Agent 使用的、与 Kilo Code 核心功能交互的 API 集合。
 * 此处为这些 API 函数提供了符合类型定义的占位实现。
 * 在实际的 Kilo Code 插件环境中，这些函数会被替换为真实实现。
 */
exports.kilo = {
    /**
     * 搜索文件或代码片段。
     * @param query 搜索查询字符串。
     * @returns 返回一个 Promise，解析为搜索结果。
     */
    search: async (query) => {
        console.log(`[Kilo API Stub] Searching for: ${query}`);
        // 返回一个模拟的空数组
        return Promise.resolve([]);
    },
    /**
     * 读取指定路径的文件内容。
     * @param filePath 文件的绝对路径。
     * @returns 返回一个 Promise，解析为文件内容的字符串。
     */
    readFile: async (filePath) => {
        console.log(`[Kilo API Stub] Reading file: ${filePath}`);
        // 返回一个空字符串作为占位符
        return Promise.resolve('');
    },
    /**
     * 将内容写入指定路径的文件。
     * @param filePath 文件的绝对路径。
     * @param content 要写入的内容。
     * @returns 返回一个 Promise，在写入完成后解析。
     */
    writeFile: async (filePath, content) => {
        console.log(`[Kilo API Stub] Writing to file: ${filePath}`);
        // void 函数不需要返回值，Promise.resolve() 即可
        return Promise.resolve();
    },
    /**
     * 执行一个 shell 命令。
     * @param command 要执行的命令字符串。
     * @returns 返回一个 Promise，解析为包含 stdout 和 stderr 的对象。
     */
    executeShell: async (command) => {
        console.log(`[Kilo API Stub] Executing command: ${command}`);
        // 返回一个模拟的成功结果
        return Promise.resolve({ stdout: 'Command executed successfully.', stderr: '' });
    },
    // 在真实的 Kilo 环境中，还会有 ui, events, commands 等对象。
    // 为了让代码能够编译通过，我们在这里提供它们的最小化占位定义。
    ui: {
        showInputBox: async (options) => {
            console.log('[Kilo API Stub] showInputBox called with:', options);
            return Promise.resolve('user input text');
        },
        showErrorMessage: (message) => {
            console.error(`[Kilo API Stub] showErrorMessage: ${message}`);
        },
    },
    events: {
        onDidSaveFile: (handler) => {
            console.log('[Kilo API Stub] onDidSaveFile handler registered.');
            // 返回一个空的 dispose 函数
            return { dispose: () => { } };
        },
    },
    commands: {
        registerCommand: (commandId, handler) => {
            console.log(`[Kilo API Stub] registerCommand: ${commandId}`);
            // 返回一个空的 dispose 函数
            return { dispose: () => { } };
        },
    },
};
//# sourceMappingURL=kilo_api.js.map