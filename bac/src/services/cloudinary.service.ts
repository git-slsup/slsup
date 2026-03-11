import { v2 as cloudinary } from 'cloudinary';
import logger from '../utils/logger';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export const uploadToCloudinary = (fileBuffer: Buffer, folder: string = 'uploads', filename?: string): Promise<any> => {
    return new Promise((resolve, reject) => {
        const options: any = {
            folder,
            resource_type: 'auto'
        };

        if (filename) {
            // Cloudinary expects extensions for 'raw' files (documents) in public_id
            // but for 'image' files, it's better to NOT include the extension in public_id
            // to avoid double extension issues (e.g., image.png.png)
            const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(filename);
            const publicId = isImage ? filename.replace(/\.[^/.]+$/, "") : filename;

            options.public_id = publicId;
            options.use_filename = true;
            options.unique_filename = true;
        }

        const uploadStream = cloudinary.uploader.upload_stream(
            options,
            (error, result) => {
                if (error) {
                    logger.error(`Cloudinary upload error: ${error}`);
                    return reject(new AppError(error.message || 'File upload failed', 500));
                }
                resolve(result);
            }
        );
        uploadStream.end(fileBuffer);
    });
};
