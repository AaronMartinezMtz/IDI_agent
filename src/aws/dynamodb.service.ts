import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

@Injectable()
export class DynamoDbService {
  readonly tableName: string;
  readonly docClient: DynamoDBDocumentClient;

  constructor(@Inject(ConfigService) private readonly configService: ConfigService) {
    this.tableName = this.configService.get<string>('DYNAMO_TABLE') || 'idi-demo-table';

    const client = new DynamoDBClient({
      region: this.configService.get<string>('AWS_REGION') || 'us-east-1',
    });

    this.docClient = DynamoDBDocumentClient.from(client, {
      marshallOptions: { removeUndefinedValues: true },
    });
  }
}
