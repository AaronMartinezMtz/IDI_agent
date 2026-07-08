import { Inject, Injectable } from '@nestjs/common';
import { DynamoDbService } from 'src/aws/dynamodb.service';
import { S3StorageService } from 'src/aws/s3-storage.service';
import { DynamoSongItem } from 'src/aws/dynamo.types';
import { DeleteCommand, GetCommand, PutCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { readdir, stat, readFile } from 'fs/promises';
import { join } from 'path';

interface PaginationOptions {
  page: number;
  limit: number;
  search?: string;
}

@Injectable()
export class SongsService {
  constructor(
    @Inject(DynamoDbService) private readonly db: DynamoDbService,
    @Inject(S3StorageService) private readonly s3: S3StorageService,
  ) {}

  async createAndSaveImages(title: string, files: Express.Multer.File[]) {
    const id = await this.nextId('SONG');
    const now = new Date().toISOString();
    const images = [];

    for (let index = 0; index < files.length; index++) {
      const url = await this.s3.uploadFile(files[index], `songs/${id}`);
      images.push({ id: index + 1, url });
    }

    const song: DynamoSongItem = {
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

    await this.db.docClient.send(
      new PutCommand({
        TableName: this.db.tableName,
        Item: song,
        ConditionExpression: 'attribute_not_exists(pk)',
      }),
    );

    return this.toPublicSong(song);
  }

  async createAndSaveSongsFromFolder(baseDir: string) {
    const subfolders = await readdir(baseDir);
    const createdSongs = [];

    for (const folder of subfolders) {
      const folderPath = join(baseDir, folder);
      const folderStat = await stat(folderPath);
      if (!folderStat.isDirectory()) continue;

      try {
        const files = await readdir(folderPath);
        const multerLikeFiles: Express.Multer.File[] = [];

        for (const file of files) {
          try {
            const filePath = join(folderPath, file);
            const fileStat = await stat(filePath);
            if (!fileStat.isFile()) continue;

            const buffer = await readFile(filePath);
            multerLikeFiles.push({
              fieldname: 'files',
              originalname: file,
              encoding: '7bit',
              mimetype: this.guessMimeType(file),
              size: buffer.length,
              buffer,
            } as Express.Multer.File);
          } catch (error) {
            console.error(`❌ Error al procesar imagen "${file}" en ${folder}:`, error);
          }
        }

        if (multerLikeFiles.length > 0) {
          createdSongs.push(await this.createAndSaveImages(folder, multerLikeFiles));
        }
      } catch (error) {
        console.error(`❌ Error al procesar carpeta "${folder}":`, error);
      }
    }

    return createdSongs;
  }

  async findAllPaginated(options: PaginationOptions) {
    const { page, limit, search } = options;
    const normalizedSearchWords = (search || '').toLowerCase().trim().split(/\s+/).filter(Boolean);

    const result = await this.db.docClient.send(
      new ScanCommand({
        TableName: this.db.tableName,
        FilterExpression: 'entityType = :entityType',
        ExpressionAttributeValues: { ':entityType': 'SONG' },
      }),
    );

    let songs = ((result.Items || []) as DynamoSongItem[])
      .filter((song) => {
        if (normalizedSearchWords.length === 0) return true;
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

  async find(id: number) {
    try {
      const result = await this.db.docClient.send(
        new GetCommand({
          TableName: this.db.tableName,
          Key: { pk: `SONG#${id}`, sk: 'PROFILE' },
        }),
      );

      if (!result.Item) return { status: false, song: null };
      return { status: true, song: this.toPublicSong(result.Item as DynamoSongItem) };
    } catch (error) {
      return { status: false };
    }
  }

  async remove(id: number) {
    await this.db.docClient.send(
      new DeleteCommand({
        TableName: this.db.tableName,
        Key: { pk: `SONG#${id}`, sk: 'PROFILE' },
      }),
    );
    return { status: true };
  }

  private toPublicSong(song: DynamoSongItem) {
    const { pk, sk, entityType, titleLower, ...publicSong } = song;
    return publicSong;
  }

  private async nextId(entity: 'USER' | 'SONG'): Promise<number> {
    const result = await this.db.docClient.send(
      new UpdateCommand({
        TableName: this.db.tableName,
        Key: { pk: `COUNTER#${entity}`, sk: 'COUNTER' },
        UpdateExpression: 'ADD #value :inc',
        ExpressionAttributeNames: { '#value': 'value' },
        ExpressionAttributeValues: { ':inc': 1 },
        ReturnValues: 'UPDATED_NEW',
      }),
    );
    return Number(result.Attributes?.value || 1);
  }

  private guessMimeType(fileName: string) {
    const lower = fileName.toLowerCase();
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.webp')) return 'image/webp';
    if (lower.endsWith('.gif')) return 'image/gif';
    return 'image/jpeg';
  }
}
