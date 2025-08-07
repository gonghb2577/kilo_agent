"use strict";
// ui/view_provider.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViewProvider = exports.UIMessenger = void 0;
const vscode_1 = require("vscode");
const markdown_renderer_1 = require("./markdown_renderer");
// UIMessenger 将作为与Webview通信的静态工具类
class UIMessenger {
    static setPanel(panel) {
        this.panel = panel;
    }
    static postMessage(message) {
        if (this.panel) {
            this.panel.webview.postMessage(message);
        }
    }
}
exports.UIMessenger = UIMessenger;
class ViewProvider {
    constructor(extensionUri) {
        this.disposables = [];
        this.extensionUri = extensionUri;
    }
    show() {
        const column = vscode_1.window.activeTextEditor ? vscode_1.window.activeTextEditor.viewColumn : undefined;
        if (this.panel) {
            this.panel.reveal(column);
            return;
        }
        this.panel = vscode_1.window.createWebviewPanel('kiloAgentChat', 'Kilo Agent Chat', column || vscode_1.ViewColumn.One, { enableScripts: true, localResourceRoots: [vscode_1.Uri.joinPath(this.extensionUri, 'media')] });
        // 将新创建的 panel 注册到 UIMessenger
        UIMessenger.setPanel(this.panel);
        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
        this.panel.webview.html = this.getWebviewContent(this.panel.webview, this.extensionUri);
    }
    update(messages) {
        if (this.panel) {
            this.panel.webview.postMessage({
                command: 'updateMessages',
                messages: messages.map(msg => ({
                    role: msg.role,
                    content: markdown_renderer_1.MarkdownRenderer.render(msg.content) // 静态方法调用
                }))
            });
        }
    }
    dispose() { }
    getWebviewContent(webview, extensionUri) {
        // ... (您的 HTML 内容保持不变)
        return `<!DOCTYPE html>...`;
    }
}
exports.ViewProvider = ViewProvider;
//# sourceMappingURL=view_provider.js.map