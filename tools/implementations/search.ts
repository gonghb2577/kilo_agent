import { ITool, ToolInput, ToolOutput } from '../tool_interface';
import { kilo } from '../../kilo_api';

export class SearchTool implements ITool {
    public readonly name = "kilo.search";
    public readonly description = "Performs a keyword-based search across the workspace to find relevant files.";

    public async execute(input: ToolInput): Promise<ToolOutput> {
        const { query } = input;
        if (!query || typeof query !== 'string') {
            return { success: false, error: "Input error: 'query' is a required string." };
        }
        try {
            console.log(`[SearchTool] Searching for: "${query}"`);
            const results = await kilo.search(query);
            console.log(`[SearchTool] Found ${results.length} results.`);
            return { success: true, data: { results: results } };
        } catch (error: any) {
            return { success: false, error: `Search failed: ${error.message}` };
        }
    }
}