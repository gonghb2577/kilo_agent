import { ITool, ToolInput, ToolOutput } from '../tool_interface';
import { kilo } from '../../kilo_api';

export class ReadFileTool implements ITool {
    public readonly name = "kilo.readFile";
    public readonly description = "Reads the entire content of a single specified file from the workspace.";

    public async execute(input: ToolInput): Promise<ToolOutput> {
        const filePath = input.filePath;
        if (!filePath || typeof filePath !== 'string') {
            return { success: false, error: "Input error: 'filePath' is a required string." };
        }
        try {
            const content = await kilo.readFile(filePath);
            console.log(`[ReadFileTool] Successfully read ${content.length} characters from ${filePath}.`);
            return { success: true, data: { content: `Content of ${filePath}:\n\n${content}` } };
        } catch (error: any) {
            return { success: false, error: `Failed to read file '${filePath}': ${error.message}` };
        }
    }
}