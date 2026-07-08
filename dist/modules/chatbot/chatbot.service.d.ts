import { ConfigService } from '@nestjs/config';
export declare class ChatbotService {
    private readonly configService;
    private client;
    constructor(configService: ConfigService);
    sendMessage(message: string, sessionId: string): Promise<{
        response: string;
        sessionId: string;
    }>;
}
