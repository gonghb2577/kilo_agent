import * as fs from 'fs/promises';
import * as path from 'path';

/**
 * 一个更健壮的模板填充函数。
 * @param template 模板字符串。
 * @param variables 包含要替换的变量的对象。
 * @returns 格式化后的字符串。
 */
function fillTemplate(template: string, variables: Record<string, any>): string {
    // 修正正则表达式，以正确匹配包含下划线的变量名，如 {{steering_context}}
    // \s* 允许变量名周围有空格，如 {{ steering_context }}
    return template.replace(/{{\s*([\w_]+)\s*}}/g, (match, key) => {
        // 如果在变量对象中找到key，则替换，否则保留原始占位符以方便调试
        return key in variables ? variables[key] : match;
    });
}

export class PromptEngine {
    private readonly basePath: string;

    constructor() {
        // 确保路径解析正确
        this.basePath = path.resolve(__dirname, '..', 'assets', 'prompts');
    }

    /**
     * 异步加载并格式化一个提示词模板。
     * @param promptPath - 相对于 prompts/ 目录的路径 (例如, 'mastermind/system')。
     * @param variables - 用于填充模板占位符的键值对。
     * @returns 一个包含格式化后提示词的Promise。
     */
    public async get(promptPath: string, variables: Record<string, any> = {}): Promise<string> {
        try {
            const filePath = path.join(this.basePath, `${promptPath}.md`);
            const template = await fs.readFile(filePath, 'utf-8');
            return fillTemplate(template, variables);
        } catch (error) {
            console.error(`[PromptEngine] Error loading prompt: ${promptPath}.md`, error);
            // 抛出错误以便上层调用者可以捕获
            throw new Error(`Could not load prompt: ${promptPath}.md`);
        }
    }
}