import { kilo } from '../../kilo_api';

interface SteeringFile {
    fileName: string;
    content: string;
}

export class SteeringProvider {
    private readonly STEERING_FILES = ['tech.md', 'product.md', 'structure.md'];

    public async getSteeringContext(): Promise<string> {
        console.log('[SteeringProvider] Gathering steering context...');
        
        const filePromises = this.STEERING_FILES.map(fileName => this.readSteeringFile(fileName));
        const settledPromises = await Promise.allSettled(filePromises);

        const validFiles = settledPromises
            .filter(result => result.status === 'fulfilled' && result.value.content)
            .map(result => (result as PromiseFulfilledResult<SteeringFile>).value);

        let aggregatedContext = "### Project Steering Guidance\n";

        if (validFiles.length === 0) {
            aggregatedContext += "No steering files (tech.md, product.md, structure.md) found. Proceeding with default behavior.\n";
        } else {
            validFiles.forEach(file => {
                aggregatedContext += `--- BEGIN ${file.fileName} ---\n${file.content}\n--- END ${file.fileName} ---\n\n`;
            });
        }

        return aggregatedContext;
    }

    private async readSteeringFile(fileName: string): Promise<SteeringFile> {
        try {
            const content = await kilo.readFile(fileName);
            return { fileName, content };
        } catch (error) {
            // This is not a critical error, so we resolve an empty content
            // The main method will handle the case where no files are found.
            return { fileName, content: '' };
        }
    }
}