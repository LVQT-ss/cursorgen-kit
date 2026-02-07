import {
      Controller,
      Post,
      Delete,
      Get,
      Param,
      UseInterceptors,
      UploadedFile,
      UploadedFiles,
      Query,
      BadRequestException,
      UseGuards,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiConsumes, ApiBody, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { StorageService, UploadResult } from './storage.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_MIME_TYPES = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
];

@ApiTags('storage')
@Controller('storage')
export class StorageController {
      constructor(private readonly storageService: StorageService) { }

      @Post('upload')
      @UseGuards(JwtAuthGuard, RolesGuard)
      @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
      @ApiBearerAuth('JWT-auth')
      @ApiOperation({ summary: 'Upload single file to R2' })
      @ApiConsumes('multipart/form-data')
      @ApiBody({
            schema: {
                  type: 'object',
                  properties: {
                        file: { type: 'string', format: 'binary' },
                        folder: { type: 'string', default: 'products' },
                  },
            },
      })
      @UseInterceptors(
            FileInterceptor('file', {
                  limits: { fileSize: MAX_FILE_SIZE },
                  fileFilter: (req, file, cb) => {
                        if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
                              cb(null, true);
                        } else {
                              cb(new BadRequestException('Invalid file type. Only images allowed.'), false);
                        }
                  },
            }),
      )
      async uploadFile(
            @UploadedFile() file: Express.Multer.File,
            @Query('folder') folder?: string,
      ): Promise<UploadResult> {
            if (!file) {
                  throw new BadRequestException('No file uploaded');
            }
            return this.storageService.uploadFile(file, { folder: folder || 'products' });
      }

      @Post('upload/multiple')
      @UseGuards(JwtAuthGuard, RolesGuard)
      @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
      @ApiBearerAuth('JWT-auth')
      @ApiOperation({ summary: 'Upload multiple files to R2' })
      @ApiConsumes('multipart/form-data')
      @UseInterceptors(
            FilesInterceptor('files', 10, {
                  limits: { fileSize: MAX_FILE_SIZE },
                  fileFilter: (req, file, cb) => {
                        if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
                              cb(null, true);
                        } else {
                              cb(new BadRequestException('Invalid file type'), false);
                        }
                  },
            }),
      )
      async uploadFiles(
            @UploadedFiles() files: Express.Multer.File[],
            @Query('folder') folder?: string,
      ): Promise<UploadResult[]> {
            if (!files || files.length === 0) {
                  throw new BadRequestException('No files uploaded');
            }
            return this.storageService.uploadFiles(files, { folder: folder || 'products' });
      }

      @Delete(':key')
      @UseGuards(JwtAuthGuard, RolesGuard)
      @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
      @ApiBearerAuth('JWT-auth')
      @ApiOperation({ summary: 'Delete file from R2' })
      async deleteFile(@Param('key') key: string): Promise<{ success: boolean }> {
            const success = await this.storageService.deleteFile(key);
            return { success };
      }

      @Get('list')
      @UseGuards(JwtAuthGuard, RolesGuard)
      @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
      @ApiBearerAuth('JWT-auth')
      @ApiOperation({ summary: 'List files in folder' })
      async listFiles(@Query('folder') folder: string): Promise<string[]> {
            return this.storageService.listFiles(folder || 'products');
      }

      @Get('status')
      @ApiOperation({ summary: 'Check storage service status' })
      async getStatus(): Promise<{ enabled: boolean }> {
            return { enabled: this.storageService.isStorageEnabled() };
      }
}
