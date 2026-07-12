import 'multer';

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UploadApiResponse, v2 as cloudinary } from 'cloudinary';
import * as streamifier from 'streamifier';

@Injectable()
export class CloudinaryService {
    private logger = new Logger(CloudinaryService.name);

    constructor(private configService: ConfigService) {
        cloudinary.config({
            cloud_name: this.configService.get<string>('cloudinary.cloudName')!,
            api_key: this.configService.get<string>('cloudinary.apiKey')!,
            api_secret: this.configService.get<string>('cloudinary.apiSecret')!,
        });
    }

    uploadImage(file: Express.Multer.File): Promise<UploadApiResponse> {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream({ folder: 'BuddyScript/Posts' }, (error, result) => {
                if (error) {
                    this.logger.error('Error uploading image to Cloudinary', error);
                    return reject(new Error(error.message));
                }
                if (!result) {
                    return reject(new Error('Failed to upload image'));
                }
                resolve(result);
            });

            streamifier.createReadStream(file.buffer).pipe(uploadStream);
        });
    }
}
