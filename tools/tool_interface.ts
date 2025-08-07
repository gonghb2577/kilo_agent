/**
 * 定义了所有工具的输入结构。
 */
export type ToolInput = Record<string, any>;

/**
 * 定义了所有工具统一的输出结构。
 */
export type ToolOutput = {
    success: boolean;
    data?: Record<string, any>; // 成功时返回的数据
    error?: string;           // 失败时返回的错误信息
};

/**
 * 所有工具类都必须实现的接口契约。
 */
export interface ITool {
    /**
     * 工具的唯一名称，必须设为只读以保证其在运行时不被修改。
     */
    readonly name: string;

    /**
     * 工具功能的简短描述。
     */
    readonly description: string;

    /**
     * 执行工具的核心逻辑。
     * @param input 从LLM解析出的参数对象。
     * @returns 一个包含执行结果的Promise。
     */
    execute(input: ToolInput): Promise<ToolOutput>;
}