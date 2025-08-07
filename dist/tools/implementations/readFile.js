"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReadFileTool = void 0;
const kilo_api_1 = require("../../kilo_api");
class ReadFileTool {
    constructor() {
        this.name = "kilo.readFile";
        this.description = "Reads the entire content of a single specified file from the workspace.";
    }
    async execute(input) {
        const filePath = input.filePath;
        if (!filePath || typeof filePath !== 'string') {
            return { success: false, error: "Input error: 'filePath' is a required string." };
        }
        try {
            const content = await kilo_api_1.kilo.readFile(filePath);
            console.log(`[ReadFileTool] Successfully read ${content.length} characters from ${filePath}.`);
            return { success: true, data: { content: `Content of ${filePath}:\n\n${content}` } };
        }
        catch (error) {
            return { success: false, error: `Failed to read file '${filePath}': ${error.message}` };
        }
    }
}
exports.ReadFileTool = ReadFileTool;
//# sourceMappingURL=readFile.js.map