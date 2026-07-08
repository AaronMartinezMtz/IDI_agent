"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatbotService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_bedrock_agent_runtime_1 = require("@aws-sdk/client-bedrock-agent-runtime");
let ChatbotService = class ChatbotService {
    constructor(configService) {
        this.configService = configService;
        const region = this.configService.get('AWS_REGION') || 'us-east-1';
        const accessKeyId = this.configService.get('AWS_ACCESS_KEY_ID');
        const secretAccessKey = this.configService.get('AWS_SECRET_ACCESS_KEY');
        if (accessKeyId && secretAccessKey) {
            this.client = new client_bedrock_agent_runtime_1.BedrockAgentRuntimeClient({
                region,
                credentials: {
                    accessKeyId,
                    secretAccessKey,
                },
            });
        }
        else {
            this.client = new client_bedrock_agent_runtime_1.BedrockAgentRuntimeClient({ region });
        }
    }
    async sendMessage(message, sessionId) {
        const agentId = this.configService.get('AWS_BEDROCK_AGENT_ID');
        const agentAliasId = this.configService.get('AWS_BEDROCK_AGENT_ALIAS_ID');
        if (!agentId || !agentAliasId) {
            throw new common_1.InternalServerErrorException('Las variables de entorno AWS_BEDROCK_AGENT_ID y/o AWS_BEDROCK_AGENT_ALIAS_ID no están configuradas.');
        }
        try {
            const command = new client_bedrock_agent_runtime_1.InvokeAgentCommand({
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
        }
        catch (error) {
            console.error('Error invoking Bedrock Agent:', error);
            throw new common_1.InternalServerErrorException(`Error al comunicarse con el chatbot: ${error.message || error}`);
        }
    }
};
exports.ChatbotService = ChatbotService;
exports.ChatbotService = ChatbotService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ChatbotService);
//# sourceMappingURL=chatbot.service.js.map