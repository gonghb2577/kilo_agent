# Kilo Agent 集成指南

本文档将指导您如何将构建好的 Kilo Agent 集成到现有的 Kilo Code 插件项目中。

## 先决条件

- 您拥有一个正在开发的 Kilo Code 插件项目。
- 您已经成功在本 Kilo Agent 项目的根目录中运行 `npm run build`，并生成了 `dist` 目录。

## 集成步骤

1.  **复制 `dist` 目录**:
    *   将本项目根目录下生成的 `dist` 文件夹，完整地复制到您的 Kilo Code 插件项目的根目录中。

2.  **复制 `assets` 目录**:
    *   将本项目的 `assets` 文件夹（其中包含所有 prompt 模板）也完整地复制到您的 Kilo Code 插件项目的根目录中。

3.  **合并 `package.json` 依赖**:
    *   打开本项目的 `package.json` 文件。
    *   将其中的 `"dependencies"` 部分的所有依赖项（如 `"marked"`, `"dompurify"` 等）合并到您的 Kilo Code 插件项目的 `package.json` 文件中。
    *   **示例**:
        ```json
        // 在您插件的 package.json 中
        "dependencies": {
          // ...您原有的依赖
          "@types/dompurify": "^3.0.5",
          "@types/marked": "^5.0.2",
          "dompurify": "^3.2.6",
          "marked": "^16.1.2"
        }
        ```
    *   在您的 Kilo Code 插件项目根目录中打开终端，运行 `npm install`，以确保这些新的依赖被正确安装。

4.  **在插件中调用 Agent**:
    *   在您的 Kilo Code 插件的主激活文件（通常是 `extension.ts` 或类似文件）中，导入 Agent 的主入口点。
        ```typescript
        import { activate as activateKiloAgent } from './dist/main';
        import * as vscode from 'vscode'; // 确保 vscode 已导入
        ```
    *   在您的插件的 `activate` 函数中，调用 Agent 的激活函数。
        ```typescript
        export function activate(context: vscode.ExtensionContext) {
            // ... 您插件原有的激活逻辑 ...

            console.log('Activating Kilo Agent...');
            try {
                const agentApi = activateKiloAgent(context);
                // 您现在可以通过 agentApi 访问 Agent 提供的功能
                // (虽然当前 Agent 是通过注册命令自我激活的，但保留 api 句柄可能未来有用)
                console.log('Kilo Agent activated successfully.');
            } catch (error) {
                console.error('Failed to activate Kilo Agent:', error);
            }
        }
        ```

## 验证集成

完成以上步骤后，重新加载或重启您的 VS Code。通过以下方式验证：

1.  打开开发者工具（`Help > Toggle Developer Tools`），在控制台中应该能看到 "Activating Kilo Agent..." 和 "Kilo-Agent has been activated successfully." 的日志信息。
2.  打开命令面板（`Ctrl+Shift+P` 或 `Cmd+Shift+P`），输入并运行 "Kilo Agent: Start New Task" 命令。
3.  如果一切正常，一个输入框会弹出，提示您描述任务。

至此，集成完成。