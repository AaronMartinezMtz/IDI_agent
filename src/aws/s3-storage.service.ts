import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

@Injectable()
export class S3StorageService {
  private readonly client: S3Client;
  private readonly bucketName?: string;
  private readonly publicBaseUrl?: string;

  constructor(@Inject(ConfigService) private readonly configService: ConfigService) {
    this.bucketName = this.configService.get<string>('S3_BUCKET');
    this.publicBaseUrl = this.configService.get<string>('S3_PUBLIC_BASE_URL');
    this.client = new S3Client({
      region: this.configService.get<string>('AWS_REGION') || 'us-east-1',
    });
  }

  async uploadFile(file: Express.Multer.File, folder = 'songs'): Promise<string> {
    if (!this.bucketName) {
      throw new Error('Falta configurar S3_BUCKET');
    }

    const extension = file.originalname?.split('.').pop() || 'bin';
    const key = `${folder}/${Date.now()}-${randomUUID()}.${extension}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    if (this.publicBaseUrl) {
      return `${this.publicBaseUrl.replace(/\/$/, '')}/${key}`;
    }

    return `https://${this.bucketName}.s3.${this.configService.get<string>('AWS_REGION') || 'us-east-1'}.amazonaws.com/${key}`;
  }
}
