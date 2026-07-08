import { Body, Controller, Inject, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ChatbotService } from './chatbot.service';
import { MessageDto } from './dto/message.dto';

@Controller('chatbot')
@UseGuards(AuthGuard())
export class ChatbotController {
  constructor(@Inject(ChatbotService) private readonly chatbotService: ChatbotService) {}

  @Post('message')
  async handleMessage(@Body() messageDto: MessageDto) {
    const { message } = messageDto;
    const sessionId = messageDto.sessionId || `session-${Math.random().toString(36).substring(2, 15)}-${Date.now()}`;
    
    const result = await this.chatbotService.sendMessage(message, sessionId);
    return result;
  }
}
