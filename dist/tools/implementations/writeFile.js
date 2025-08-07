"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WriteFileTool = void 0;
const kilo_api_1 = require("../../kilo_api");
class WriteFileTool {
    constructor() {
        this.name = "kilo.writeFile";
        this.description = "Writes or overwrites a file with new content. This will overwrite existing files.";
    }
    async execute(input) {
        const { filePath, content } = input;
        if (!filePath || typeof filePath !== 'string' || content === undefined) {
            return { success: false, error: "Input error: 'filePath' and 'content' are required." };
        }
        try {
            const contentLength = typeof content === 'string' ? content.length : 0;
            console.log(`[WriteFileTool] Writing ${contentLength} characters to file: ${filePath}`);
            await kilo_api_1.kilo.writeFile(filePath, String(content));
            return { success: true, data: { message: `Successfully wrote to ${filePath}.` } };
        }
        catch (error) {
            return { success: false, error: `Failed to write to file '${filePath}': ${error.message}` };
        }
    }
}
exports.WriteFileTool = WriteFileTool;
//# sourceMappingURL=writeFile.js.map