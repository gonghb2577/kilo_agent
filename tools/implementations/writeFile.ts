import { ITool, ToolInput, ToolOutput } from '../tool_interface';
import { kilo } from '../../kilo_api';

export class WriteFileTool implements ITool {
    public readonly name = "kilo.writeFile";
    public readonly description = "Writes or overwrites a file with new content. This will overwrite existing files.";

    public async execute(input: ToolInput): Promise<ToolOutput> {
        const { filePath, content } = input;
        if (!filePath || typeof filePath !== 'string' || content === undefined) {
            return { success: false, error: "Input error: 'filePath' and 'content' are required." };
        }
        try {
            const contentLength = typeof content === 'string' ? content.length : 0;
            console.log(`[WriteFileTool] Writing ${contentLength} characters to file: ${filePath}`);
            await kilo.writeFile(filePath, String(content));
            return { success: true, data: { message: `Successfully wrote to ${filePath}.` } };
        } catch (error: any) {
            return { success: false, error: `Failed to write to file '${filePath}': ${error.message}` };
        }
    }
}