"use strict";
// ui/markdown_renderer.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarkdownRenderer = void 0;
const marked_1 = require("marked");
const dompurify_1 = __importDefault(require("dompurify"));
// 创建一个 MarkedOptions 对象
const markedOptions = {
    pedantic: false,
    gfm: true,
    breaks: false
};
// 单独设置高亮选项（如果需要）
// marked.use({ renderer: { highlight: ... } }); // 这是更现代的用法
class MarkdownRenderer {
    // render 方法应该是一个静态方法，因为它不依赖于类的实例状态
    static render(markdown) {
        // 检查输入是否为 null 或 undefined
        if (!markdown) {
            return '';
        }
        const rawHtml = marked_1.marked.parse(markdown, markedOptions);
        const sanitizedHtml = dompurify_1.default.sanitize(rawHtml);
        return sanitizedHtml;
    }
}
exports.MarkdownRenderer = MarkdownRenderer;
//# sourceMappingURL=markdown_renderer.js.map