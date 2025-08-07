"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptEngine = void 0;
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
/**
 * 一个更健壮的模板填充函数。
 * @param template 模板字符串。
 * @param variables 包含要替换的变量的对象。
 * @returns 格式化后的字符串。
 */
function fillTemplate(template, variables) {
    // 修正正则表达式，以正确匹配包含下划线的变量名，如 {{steering_context}}
    // \s* 允许变量名周围有空格，如 {{ steering_context }}
    return template.replace(/{{\s*([\w_]+)\s*}}/g, (match, key) => {
        // 如果在变量对象中找到key，则替换，否则保留原始占位符以方便调试
        return key in variables ? variables[key] : match;
    });
}
class PromptEngine {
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
    async get(promptPath, variables = {}) {
        try {
            const filePath = path.join(this.basePath, `${promptPath}.md`);
            const template = await fs.readFile(filePath, 'utf-8');
            return fillTemplate(template, variables);
        }
        catch (error) {
            console.error(`[PromptEngine] Error loading prompt: ${promptPath}.md`, error);
            // 抛出错误以便上层调用者可以捕获
            throw new Error(`Could not load prompt: ${promptPath}.md`);
        }
    }
}
exports.PromptEngine = PromptEngine;
//# sourceMappingURL=prompt_engine.js.map