import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DynamoDbService } from './dynamodb.service';
import { S3StorageService } from './s3-storage.service';

@Module({
  imports: [ConfigModule],
  providers: [DynamoDbService, S3StorageService],
  exports: [DynamoDbService, S3StorageService],
})
export class AwsModule {}
