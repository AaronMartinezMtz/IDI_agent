import { ConfigService } from '@nestjs/config';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
export declare class DynamoDbService {
    private readonly configService;
    readonly tableName: string;
    readonly docClient: DynamoDBDocumentClient;
    constructor(configService: ConfigService);
}
