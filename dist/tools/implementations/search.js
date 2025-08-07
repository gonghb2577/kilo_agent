"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchTool = void 0;
const kilo_api_1 = require("../../kilo_api");
class SearchTool {
    constructor() {
        this.name = "kilo.search";
        this.description = "Performs a keyword-based search across the workspace to find relevant files.";
    }
    async execute(input) {
        const { query } = input;
        if (!query || typeof query !== 'string') {
            return { success: false, error: "Input error: 'query' is a required string." };
        }
        try {
            console.log(`[SearchTool] Searching for: "${query}"`);
            const results = await kilo_api_1.kilo.search(query);
            console.log(`[SearchTool] Found ${results.length} results.`);
            return { success: true, data: { results: results } };
        }
        catch (error) {
            return { success: false, error: `Search failed: ${error.message}` };
        }
    }
}
exports.SearchTool = SearchTool;
//# sourceMappingURL=search.js.map