import { ConfigService } from '@nestjs/config';
export declare class S3StorageService {
    private readonly configService;
    private readonly client;
    private readonly bucketName?;
    private readonly publicBaseUrl?;
    constructor(configService: ConfigService);
    uploadFile(file: Express.Multer.File, folder?: string): Promise<string>;
}
