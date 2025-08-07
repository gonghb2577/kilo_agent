// ui/view_provider.ts

import { window, ViewColumn, WebviewPanel, Disposable, Uri, Webview } from 'vscode';
import { MarkdownRenderer } from './markdown_renderer';
import { ChatMessage } from '../engine/state_manager';

// UIMessenger 将作为与Webview通信的静态工具类
export class UIMessenger {
    private static panel: WebviewPanel | undefined;

    public static setPanel(panel: WebviewPanel) {
        this.panel = panel;
    }

    public static postMessage(message: any) {
        if (this.panel) {
            this.panel.webview.postMessage(message);
        }
    }
}

export class ViewProvider {
    private panel: WebviewPanel | undefined;
    private disposables: Disposable[] = [];
    private extensionUri: Uri;

    constructor(extensionUri: Uri) {
        this.extensionUri = extensionUri;
    }

    public show() {
        const column = window.activeTextEditor ? window.activeTextEditor.viewColumn : undefined;

        if (this.panel) {
            this.panel.reveal(column);
            return;
        }

        this.panel = window.createWebviewPanel(
            'kiloAgentChat', 'Kilo Agent Chat', column || ViewColumn.One,
            { enableScripts: true, localResourceRoots: [Uri.joinPath(this.extensionUri, 'media')] }
        );

        // 将新创建的 panel 注册到 UIMessenger
        UIMessenger.setPanel(this.panel);

        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
        this.panel.webview.html = this.getWebviewContent(this.panel.webview, this.extensionUri);
    }

    public update(messages: ChatMessage[]) {
        if (this.panel) {
            this.panel.webview.postMessage({
                command: 'updateMessages',
                messages: messages.map(msg => ({
                    role: msg.role,
                    content: MarkdownRenderer.render(msg.content) // 静态方法调用
                }))
            });
        }
    }

    public dispose() { /* ... dispose logic ... */ }

    private getWebviewContent(webview: Webview, extensionUri: Uri): string {
        // ... (您的 HTML 内容保持不变)
        return `<!DOCTYPE html>...`;
    }
}