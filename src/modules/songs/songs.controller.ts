import { Body, Controller, Get, HttpStatus, Inject, Param, Post, Query, Redirect, Res, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { SongsService } from './songs.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Response } from 'express';
import { AuthGuard } from '@nestjs/passport';

@Controller('songs')
export class SongsController {
  constructor(@Inject(SongsService) private readonly songsService: SongsService) {}

  @Post('upload')
  @UseInterceptors(
    FilesInterceptor('files', 20, {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadSong(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('title') title: string,
  ) {
    if (!files || files.length === 0) {
      return { message: 'No se subió ningún archivo', song: null };
    }

    const song = await this.songsService.createAndSaveImages(title, files);
    return { message: 'Canción creada y archivos guardados en S3', song };
  }

  @Get()
  @UseGuards(AuthGuard())
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search = '',
  ) {
    return this.songsService.findAllPaginated({ page: +page, limit: +limit, search });
  }

  @Get('masive')
  async masive() {
    return this.songsService.createAndSaveSongsFromFolder('CANTOS');
  }

  @Get('find')
  @UseGuards(AuthGuard())
  async find(@Query('id') id?: number) {
    return this.songsService.find(+id);
  }

  // Compatibilidad temporal: las imágenes ya son URLs de S3. Si te llega una URL completa, redirige.
  @Get(':file')
  getFile(@Param('file') file: string, @Res() res: Response) {
    if (file.startsWith('http')) {
      return res.redirect(file);
    }

    return res.status(HttpStatus.NOT_FOUND).json({
      error: 'Las imágenes ahora se sirven desde S3. Usa la URL guardada en DynamoDB.',
    });
  }
}
