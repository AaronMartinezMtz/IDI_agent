import { DynamoDbService } from 'src/aws/dynamodb.service';
import { S3StorageService } from 'src/aws/s3-storage.service';
interface PaginationOptions {
    page: number;
    limit: number;
    search?: string;
}
export declare class SongsService {
    private readonly db;
    private readonly s3;
    constructor(db: DynamoDbService, s3: S3StorageService);
    createAndSaveImages(title: string, files: Express.Multer.File[]): Promise<{
        id: number;
        title: string;
        images: {
            id: number;
            url: string;
        }[];
        createdAt?: string;
        updatedAt?: string;
    }>;
    createAndSaveSongsFromFolder(baseDir: string): Promise<any[]>;
    findAllPaginated(options: PaginationOptions): Promise<{
        data: {
            id: number;
            title: string;
            images: {
                id: number;
                url: string;
            }[];
            createdAt?: string;
            updatedAt?: string;
        }[];
        total: number;
        totalPages: number;
        page: number;
        limit: number;
    }>;
    find(id: number): Promise<{
        status: boolean;
        song: {
            id: number;
            title: string;
            images: {
                id: number;
                url: string;
            }[];
            createdAt?: string;
            updatedAt?: string;
        };
    } | {
        status: boolean;
        song?: undefined;
    }>;
    remove(id: number): Promise<{
        status: boolean;
    }>;
    private toPublicSong;
    private nextId;
    private guessMimeType;
}
export {};
