// ui/markdown_renderer.ts

import { marked, MarkedOptions } from 'marked';
import DOMPurify from 'dompurify';

// 创建一个 MarkedOptions 对象
const markedOptions: MarkedOptions = {
  pedantic: false,
  gfm: true,
  breaks: false
};

// 单独设置高亮选项（如果需要）
// marked.use({ renderer: { highlight: ... } }); // 这是更现代的用法

export class MarkdownRenderer {
  // render 方法应该是一个静态方法，因为它不依赖于类的实例状态
  public static render(markdown: string): string {
    // 检查输入是否为 null 或 undefined
    if (!markdown) {
        return '';
    }
    const rawHtml = marked.parse(markdown, markedOptions);
    const sanitizedHtml = DOMPurify.sanitize(rawHtml as string);
    return sanitizedHtml;
  }
}