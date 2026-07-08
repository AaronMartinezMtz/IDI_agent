import { SongsService } from './songs.service';
import { Response } from 'express';
export declare class SongsController {
    private readonly songsService;
    constructor(songsService: SongsService);
    uploadSong(files: Express.Multer.File[], title: string): Promise<{
        message: string;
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
    }>;
    findAll(page?: number, limit?: number, search?: string): Promise<{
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
    masive(): Promise<any[]>;
    find(id?: number): Promise<{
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
    getFile(file: string, res: Response): void | Response<any, Record<string, any>>;
}
