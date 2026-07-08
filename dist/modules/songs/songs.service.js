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
exports.SongsService = void 0;
const common_1 = require("@nestjs/common");
const dynamodb_service_1 = require("../../aws/dynamodb.service");
const s3_storage_service_1 = require("../../aws/s3-storage.service");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const promises_1 = require("fs/promises");
const path_1 = require("path");
let SongsService = class SongsService {
    constructor(db, s3) {
        this.db = db;
        this.s3 = s3;
    }
    async createAndSaveImages(title, files) {
        const id = await this.nextId('SONG');
        const now = new Date().toISOString();
        const images = [];
        for (let index = 0; index < files.length; index++) {
            const url = await this.s3.uploadFile(files[index], `songs/${id}`);
            images.push({ id: index + 1, url });
        }
        const song = {
            pk: `SONG#${id}`,
            sk: 'PROFILE',
            entityType: 'SONG',
            id,
            title,
            titleLower: title.toLowerCase(),
            images,
            createdAt: now,
            updatedAt: now,
        };
        await this.db.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: this.db.tableName,
            Item: song,
            ConditionExpression: 'attribute_not_exists(pk)',
        }));
        return this.toPublicSong(song);
    }
    async createAndSaveSongsFromFolder(baseDir) {
        const subfolders = await (0, promises_1.readdir)(baseDir);
        const createdSongs = [];
        for (const folder of subfolders) {
            const folderPath = (0, path_1.join)(baseDir, folder);
            const folderStat = await (0, promises_1.stat)(folderPath);
            if (!folderStat.isDirectory())
                continue;
            try {
                const files = await (0, promises_1.readdir)(folderPath);
                const multerLikeFiles = [];
                for (const file of files) {
                    try {
                        const filePath = (0, path_1.join)(folderPath, file);
                        const fileStat = await (0, promises_1.stat)(filePath);
                        if (!fileStat.isFile())
                            continue;
                        const buffer = await (0, promises_1.readFile)(filePath);
                        multerLikeFiles.push({
                            fieldname: 'files',
                            originalname: file,
                            encoding: '7bit',
                            mimetype: this.guessMimeType(file),
                            size: buffer.length,
                            buffer,
                        });
                    }
                    catch (error) {
                        console.error(`❌ Error al procesar imagen "${file}" en ${folder}:`, error);
                    }
                }
                if (multerLikeFiles.length > 0) {
                    createdSongs.push(await this.createAndSaveImages(folder, multerLikeFiles));
                }
            }
            catch (error) {
                console.error(`❌ Error al procesar carpeta "${folder}":`, error);
            }
        }
        return createdSongs;
    }
    async findAllPaginated(options) {
        const { page, limit, search } = options;
        const normalizedSearchWords = (search || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
        const result = await this.db.docClient.send(new lib_dynamodb_1.ScanCommand({
            TableName: this.db.tableName,
            FilterExpression: 'entityType = :entityType',
            ExpressionAttributeValues: { ':entityType': 'SONG' },
        }));
        let songs = (result.Items || [])
            .filter((song) => {
            if (normalizedSearchWords.length === 0)
                return true;
            const title = song.titleLower || song.title?.toLowerCase() || '';
            return normalizedSearchWords.every((word) => title.includes(word));
        })
            .sort((a, b) => a.title.localeCompare(b.title));
        const total = songs.length;
        const totalPages = Math.ceil(total / limit);
        songs = songs.slice((page - 1) * limit, page * limit);
        return {
            data: songs.map((song) => this.toPublicSong(song)),
            total,
            totalPages,
            page,
            limit,
        };
    }
    async find(id) {
        try {
            const result = await this.db.docClient.send(new lib_dynamodb_1.GetCommand({
                TableName: this.db.tableName,
                Key: { pk: `SONG#${id}`, sk: 'PROFILE' },
            }));
            if (!result.Item)
                return { status: false, song: null };
            return { status: true, song: this.toPublicSong(result.Item) };
        }
        catch (error) {
            return { status: false };
        }
    }
    async remove(id) {
        await this.db.docClient.send(new lib_dynamodb_1.DeleteCommand({
            TableName: this.db.tableName,
            Key: { pk: `SONG#${id}`, sk: 'PROFILE' },
        }));
        return { status: true };
    }
    toPublicSong(song) {
        const { pk, sk, entityType, titleLower, ...publicSong } = song;
        return publicSong;
    }
    async nextId(entity) {
        const result = await this.db.docClient.send(new lib_dynamodb_1.UpdateCommand({
            TableName: this.db.tableName,
            Key: { pk: `COUNTER#${entity}`, sk: 'COUNTER' },
            UpdateExpression: 'ADD #value :inc',
            ExpressionAttributeNames: { '#value': 'value' },
            ExpressionAttributeValues: { ':inc': 1 },
            ReturnValues: 'UPDATED_NEW',
        }));
        return Number(result.Attributes?.value || 1);
    }
    guessMimeType(fileName) {
        const lower = fileName.toLowerCase();
        if (lower.endsWith('.png'))
            return 'image/png';
        if (lower.endsWith('.webp'))
            return 'image/webp';
        if (lower.endsWith('.gif'))
            return 'image/gif';
        return 'image/jpeg';
    }
};
exports.SongsService = SongsService;
exports.SongsService = SongsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [dynamodb_service_1.DynamoDbService,
        s3_storage_service_1.S3StorageService])
], SongsService);
//# sourceMappingURL=songs.service.js.map