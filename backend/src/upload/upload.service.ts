import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private bucket: any;

  constructor() {
    this.initFirebase();
  }

  private initFirebase() {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
    const storageBucket = process.env.FIREBASE_STORAGE_BUCKET;

    if (!serviceAccountJson || !storageBucket) {
      this.logger.warn(
        'Firebase config not found. Upload will use local placeholder URLs.',
      );
      return;
    }

    try {
      if (!admin.apps.length) {
        const serviceAccount = JSON.parse(serviceAccountJson);
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          storageBucket,
        });
      }
      this.bucket = admin.storage().bucket();
      this.logger.log('Firebase Storage initialized');
    } catch (error) {
      this.logger.error('Failed to initialize Firebase', error.message);
    }
  }

  async uploadImage(
    file: Express.Multer.File,
  ): Promise<{ url: string; filename: string }> {
    if (!this.bucket) {
      const filename = `${uuidv4()}-${file.originalname}`;
      return {
        url: `https://via.placeholder.com/800x400?text=${encodeURIComponent(file.originalname)}`,
        filename,
      };
    }

    const filename = `blog-images/${uuidv4()}-${file.originalname}`;
    const fileRef = this.bucket.file(filename);

    await fileRef.save(file.buffer, {
      metadata: {
        contentType: file.mimetype,
        metadata: { firebaseStorageDownloadTokens: uuidv4() },
      },
    });

    await fileRef.makePublic();

    const url = `https://storage.googleapis.com/${this.bucket.name}/${filename}`;
    return { url, filename };
  }
}
