import { ChatbotService } from './chatbot.service';
import { MessageDto } from './dto/message.dto';
export declare class ChatbotController {
    private readonly chatbotService;
    constructor(chatbotService: ChatbotService);
    handleMessage(messageDto: MessageDto): Promise<{
        response: string;
        sessionId: string;
    }>;
}
