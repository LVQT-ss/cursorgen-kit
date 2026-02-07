import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
      S3Client,
      PutObjectCommand,
      DeleteObjectCommand,
      GetObjectCommand,
      HeadObjectCommand,
      ListObjectsV2Command,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';

export interface UploadResult {
      key: string;
      url: string;
      size: number;
      contentType: string;
}

export interface UploadOptions {
      folder?: string;
      filename?: string;
      isPublic?: boolean;
}

@Injectable()
export class StorageService {
      private readonly logger = new Logger(StorageService.name);
      private readonly s3Client: S3Client | null = null;
      private readonly bucket: string = '';
      private readonly publicUrl: string = '';
      private readonly isEnabled: boolean;

      constructor(private configService: ConfigService) {
            const accountId = this.configService.get<string>('R2_ACCOUNT_ID');
            const accessKeyId = this.configService.get<string>('R2_ACCESS_KEY_ID');
            const secretAccessKey = this.configService.get<string>('R2_SECRET_ACCESS_KEY');
            this.bucket = this.configService.get<string>('R2_BUCKET_NAME') || 'dailyacc247';
            this.publicUrl = this.configService.get<string>('R2_PUBLIC_URL') || '';

            this.isEnabled = !!(accountId && accessKeyId && secretAccessKey);

            if (this.isEnabled) {
                  this.s3Client = new S3Client({
                        region: 'auto',
                        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
                        credentials: {
                              accessKeyId,
                              secretAccessKey,
                        },
                  });
                  this.logger.log(`R2 Storage initialized - Bucket: ${this.bucket}`);
            } else {
                  this.logger.warn('R2 Storage disabled - credentials not configured');
            }
      }

      /**
       * Upload a file to R2
       */
      async uploadFile(
            file: Express.Multer.File,
            options: UploadOptions = {},
      ): Promise<UploadResult> {
            if (!this.isEnabled || !this.s3Client) {
                  throw new BadRequestException('Storage service is not configured');
            }

            const { folder = 'uploads', filename, isPublic = true } = options;
            const ext = path.extname(file.originalname);
            const key = `${folder}/${filename || uuidv4()}${ext}`;

            try {
                  await this.s3Client.send(
                        new PutObjectCommand({
                              Bucket: this.bucket,
                              Key: key,
                              Body: file.buffer,
                              ContentType: file.mimetype,
                              CacheControl: 'public, max-age=31536000', // 1 year cache
                        }),
                  );

                  const url = this.getPublicUrl(key);
                  this.logger.log(`Uploaded: ${key} (${file.size} bytes)`);

                  return {
                        key,
                        url,
                        size: file.size,
                        contentType: file.mimetype,
                  };
            } catch (error) {
                  this.logger.error(`Upload failed: ${error.message}`);
                  throw new BadRequestException('Failed to upload file');
            }
      }

      /**
       * Upload multiple files
       */
      async uploadFiles(
            files: Express.Multer.File[],
            options: UploadOptions = {},
      ): Promise<UploadResult[]> {
            const results = await Promise.all(
                  files.map((file) => this.uploadFile(file, options)),
            );
            return results;
      }

      /**
       * Delete a file from R2
       */
      async deleteFile(key: string): Promise<boolean> {
            if (!this.isEnabled || !this.s3Client) {
                  return false;
            }

            try {
                  await this.s3Client.send(
                        new DeleteObjectCommand({
                              Bucket: this.bucket,
                              Key: key,
                        }),
                  );
                  this.logger.log(`Deleted: ${key}`);
                  return true;
            } catch (error) {
                  this.logger.error(`Delete failed: ${error.message}`);
                  return false;
            }
      }

      /**
       * Delete multiple files
       */
      async deleteFiles(keys: string[]): Promise<void> {
            await Promise.all(keys.map((key) => this.deleteFile(key)));
      }

      /**
       * Get file info
       */
      async getFileInfo(key: string): Promise<{ size: number; contentType: string } | null> {
            if (!this.isEnabled || !this.s3Client) {
                  return null;
            }

            try {
                  const response = await this.s3Client.send(
                        new HeadObjectCommand({
                              Bucket: this.bucket,
                              Key: key,
                        }),
                  );
                  return {
                        size: response.ContentLength || 0,
                        contentType: response.ContentType || 'application/octet-stream',
                  };
            } catch {
                  return null;
            }
      }

      /**
       * List files in a folder
       */
      async listFiles(folder: string, maxKeys = 100): Promise<string[]> {
            if (!this.isEnabled || !this.s3Client) {
                  return [];
            }

            try {
                  const response = await this.s3Client.send(
                        new ListObjectsV2Command({
                              Bucket: this.bucket,
                              Prefix: folder,
                              MaxKeys: maxKeys,
                        }),
                  );
                  return response.Contents?.map((obj) => obj.Key || '') || [];
            } catch {
                  return [];
            }
      }

      /**
       * Get signed URL for private file
       */
      async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
            if (!this.isEnabled || !this.s3Client) {
                  throw new BadRequestException('Storage service is not configured');
            }

            const command = new GetObjectCommand({
                  Bucket: this.bucket,
                  Key: key,
            });

            return getSignedUrl(this.s3Client, command, { expiresIn });
      }

      /**
       * Get public URL for a file
       */
      getPublicUrl(key: string): string {
            if (this.publicUrl) {
                  return `${this.publicUrl}/${key}`;
            }
            // Fallback to Cloudflare R2 public bucket URL
            return `https://${this.bucket}.r2.dev/${key}`;
      }

      /**
       * Check if storage is enabled
       */
      isStorageEnabled(): boolean {
            return this.isEnabled;
      }

      /**
       * Upload from URL (fetch and upload)
       */
      async uploadFromUrl(
            url: string,
            options: UploadOptions = {},
      ): Promise<UploadResult> {
            const response = await fetch(url);
            const buffer = Buffer.from(await response.arrayBuffer());
            const contentType = response.headers.get('content-type') || 'image/jpeg';

            const file: Express.Multer.File = {
                  buffer,
                  mimetype: contentType,
                  originalname: path.basename(new URL(url).pathname) || 'image.jpg',
                  size: buffer.length,
            } as Express.Multer.File;

            return this.uploadFile(file, options);
      }
}
