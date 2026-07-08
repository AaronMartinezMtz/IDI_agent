import { Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BedrockAgentRuntimeClient, InvokeAgentCommand } from '@aws-sdk/client-bedrock-agent-runtime';

@Injectable()
export class ChatbotService {
  private client: BedrockAgentRuntimeClient;

  constructor(@Inject(ConfigService) private readonly configService: ConfigService) {
    const region =
      this.configService.get<string>('AWS_REGION') ||
      process.env.AWS_REGION ||
      'us-east-1';

    // En Lambda usar el rol IAM (incluye session token automáticamente).
    // No pasar AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY manualmente: sin session token falla.
    this.client = new BedrockAgentRuntimeClient({ region });
  }

  async sendMessage(message: string, sessionId: string): Promise<{ response: string; sessionId: string }> {
    const agentId = this.configService.get<string>('AWS_BEDROCK_AGENT_ID') || process.env.AWS_BEDROCK_AGENT_ID;
    const agentAliasId = this.configService.get<string>('AWS_BEDROCK_AGENT_ALIAS_ID') || process.env.AWS_BEDROCK_AGENT_ALIAS_ID;

    if (!agentId || !agentAliasId) {
      throw new InternalServerErrorException('Las variables de entorno AWS_BEDROCK_AGENT_ID y/o AWS_BEDROCK_AGENT_ALIAS_ID no están configuradas.');
    }

    try {
      const command = new InvokeAgentCommand({
        agentId,
        agentAliasId,
        sessionId,
        inputText: message,
      });

      const response = await this.client.send(command);
      let completionText = '';

      if (response.completion) {
        for await (const chunk of response.completion) {
          if (chunk.chunk && chunk.chunk.bytes) {
            const text = new TextDecoder('utf-8').decode(chunk.chunk.bytes);
            completionText += text;
          }
        }
      }

      return {
        response: completionText,
        sessionId,
      };
    } catch (error) {
      console.error('Error invoking Bedrock Agent:', error);
      throw new InternalServerErrorException(`Error al comunicarse con el chatbot: ${error.message || error}`);
    }
  }
}
