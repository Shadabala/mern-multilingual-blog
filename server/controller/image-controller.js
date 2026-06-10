import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3 } from '../config/s3.js';
import Upload from '../model/upload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'all');

// Mapping extensions to types (same as kash)
const EXT_TYPE_MAP = {
    jpg: 'image', jpeg: 'image', png: 'image', svg: 'image',
    webp: 'image', gif: 'image',
    mp4: 'video', mpg: 'video', mpeg: 'video', webm: 'video',
    ogg: 'video', avi: 'video', mov: 'video',
    mp3: 'audio', wav: 'audio', aac: 'audio', wma: 'audio',
    zip: 'archive', rar: 'archive', '7z': 'archive',
    doc: 'document', docx: 'document', pdf: 'document',
    txt: 'document', csv: 'document', xls: 'document', xlsx: 'document',
};

/**
 * UPLOAD IMAGE
 * Matches kash flow:
 *   1. Multer saves to local disk (or memoryStorage for S3)
 *   2. If FILESYSTEM_DRIVER=s3 → push file to S3 bucket, delete local copy
 *   3. Save Upload record in DB with file_name = "uploads/all/<filename>"
 *   4. Return the server URL: /file/<filename>  (getImage handles S3 presigned redirect)
 */
export const uploadImage = async (request, response) => {
    try {
        if (!request.file) {
            return response.status(404).json({ msg: 'File not found' });
        }

        const driver = process.env.FILESYSTEM_DRIVER || 'local';
        const originalName = request.file.originalname;
        const extension = path.extname(originalName).replace('.', '').toLowerCase();
        const fileType = EXT_TYPE_MAP[extension] || 'other';
        const fileOriginalName = path.basename(originalName, path.extname(originalName));

        let storedFileName; // the filename portion (without "uploads/all/" prefix)

        if (driver === 's3') {
            // S3 mode: file is in memory buffer (multer.memoryStorage)
            storedFileName = request.file.originalname
                ? `${Date.now()}-${Math.random().toString(36).substring(2, 10)}.${extension}`
                : request.file.filename;

            const s3Key = `uploads/all/${storedFileName}`;

            await s3.send(
                new PutObjectCommand({
                    Bucket: process.env.AWS_BUCKET_NAME,
                    Key: s3Key,
                    Body: request.file.buffer,
                    ContentType: request.file.mimetype,
                })
            );
        } else {
            // Local mode: multer already saved the file to disk
            storedFileName = request.file.filename;
        }

        // Save Upload record in DB (like kash Upload model with snake_case fields)
        const username = request.user?.username || null;
        const upload = await Upload.create({
            file_original_name: fileOriginalName,
            file_name: `uploads/all/${storedFileName}`,
            user_id: username,
            file_size: request.file.size,
            extension: extension,
            type: fileType,
        });

        // Return the URL using our /file/:filename route (which handles local vs S3 serving)
        const baseUrl = `${request.protocol}://${request.get('host')}`;
        const imageUrl = `${baseUrl}/file/${storedFileName}`;

        return response.status(200).json(imageUrl);
    } catch (error) {
        console.error('Upload error:', error);
        return response.status(500).json({ msg: error.message });
    }
};

/**
 * GET / SERVE IMAGE
 * Matches kash flow:
 *   - If FILESYSTEM_DRIVER=s3 → generate presigned URL and redirect
 *   - If local → serve file from disk
 */
export const getImage = async (request, response) => {
    try {
        const driver = process.env.FILESYSTEM_DRIVER || 'local';
        const fileName = request.params.filename;

        if (driver === 's3') {
            const s3Key = `uploads/all/${fileName}`;

            const command = new GetObjectCommand({
                Bucket: process.env.AWS_BUCKET_NAME,
                Key: s3Key,
            });

            const signedUrl = await getSignedUrl(s3, command, {
                expiresIn: 3600, // 1 hour
            });

            return response.redirect(signedUrl);
        }

        // Local: serve from uploads/all directory
        const filePath = path.join(UPLOAD_DIR, fileName);

        if (!fs.existsSync(filePath)) {
            return response.status(404).json({ msg: 'File not found' });
        }

        return response.sendFile(fileName, { root: UPLOAD_DIR });
    } catch (error) {
        console.error('Get image error:', error);
        return response.status(500).json({ msg: error.message });
    }
};

/**
 * DELETE IMAGE
 * Matches kash flow:
 *   - If FILESYSTEM_DRIVER=s3 → delete from S3 bucket
 *   - Also delete local file if it exists
 *   - Delete the Upload DB record
 */
export const deleteImage = async (request, response) => {
    try {
        const { id } = request.params;
        const driver = process.env.FILESYSTEM_DRIVER || 'local';

        const upload = await Upload.findById(id);
        if (!upload) {
            return response.status(404).json({ msg: 'Upload not found' });
        }

        // Only admin or the file owner can delete the file
        if (request.user?.username !== 'admin' && upload.user_id !== request.user?.username) {
            return response.status(403).json({ msg: 'Forbidden: You do not have permission to delete this file' });
        }

        // Delete from S3 if applicable
        if (driver === 's3') {
            try {
                await s3.send(
                    new DeleteObjectCommand({
                        Bucket: process.env.AWS_BUCKET_NAME,
                        Key: upload.file_name, // "uploads/all/xxx.ext"
                    })
                );
            } catch (s3Err) {
                console.error('S3 delete error:', s3Err);
            }
        }

        // Delete local file if it exists
        const localPath = path.join(__dirname, '..', upload.file_name);
        if (fs.existsSync(localPath)) {
            try {
                fs.unlinkSync(localPath);
            } catch (fsErr) {
                console.error('Local file delete error:', fsErr);
            }
        }

        // Delete DB record
        await Upload.findByIdAndDelete(id);

        return response.status(200).json({ msg: 'File deleted successfully' });
    } catch (error) {
        console.error('Delete image error:', error);
        return response.status(500).json({ msg: error.message });
    }
};

/**
 * Helper: Delete image by URL (used by post-controller when updating/deleting posts)
 * Extracts filename from URL like "http://localhost:8000/file/xxx.ext"
 * Handles both S3 and local deletion + DB record cleanup
 */
export const deleteImageByUrl = async (pictureUrl) => {
    if (!pictureUrl) return;

    try {
        const driver = process.env.FILESYSTEM_DRIVER || 'local';

        // Extract filename from the URL
        const filename = pictureUrl.split('/file/')[1];
        if (!filename) return;

        const storedPath = `uploads/all/${filename}`;

        // Delete from S3
        if (driver === 's3') {
            try {
                await s3.send(
                    new DeleteObjectCommand({
                        Bucket: process.env.AWS_BUCKET_NAME,
                        Key: storedPath,
                    })
                );
            } catch (s3Err) {
                console.error('S3 delete error:', s3Err);
            }
        }

        // Delete local file if exists
        const localPath = path.join(UPLOAD_DIR, filename);
        if (fs.existsSync(localPath)) {
            try {
                fs.unlinkSync(localPath);
            } catch (fsErr) {
                console.error('Local file delete error:', fsErr);
            }
        }

        // Delete DB record
        await Upload.findOneAndDelete({ file_name: storedPath });
    } catch (error) {
        console.error('deleteImageByUrl error:', error);
    }
};

/**
 * GET UPLOADED FILES
 * Query: search, sort, page
 * Only admin can see all files, regular users only see their own.
 */
export const getUploadedFiles = async (request, response) => {
    try {
        const username = request.user?.username;
        if (!username) {
            return response.status(401).json({ msg: 'Unauthorized' });
        }

        let query = {};
        if (username !== 'admin') {
            query.user_id = username;
        }

        const { search, sort } = request.query;

        if (search) {
            query.file_original_name = { $regex: search, $options: 'i' };
        }

        let sortOption = { createdAt: -1 };
        if (sort) {
            switch (sort) {
                case 'newest':
                    sortOption = { createdAt: -1 };
                    break;
                case 'oldest':
                    sortOption = { createdAt: 1 };
                    break;
                case 'smallest':
                    sortOption = { file_size: 1 };
                    break;
                case 'largest':
                    sortOption = { file_size: -1 };
                    break;
            }
        }

        const page = parseInt(request.query.page) || 1;
        const limit = 60;
        const skip = (page - 1) * limit;

        const total = await Upload.countDocuments(query);
        const files = await Upload.find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(limit);

        const baseUrl = `${request.protocol}://${request.get('host')}`;
        const mappedFiles = files.map(file => {
            const filename = file.file_name.split('uploads/all/')[1] || file.file_name;
            return {
                _id: file._id,
                file_original_name: file.file_original_name,
                file_name: file.file_name,
                url: `${baseUrl}/file/${filename}`,
                user_id: file.user_id,
                file_size: file.file_size,
                extension: file.extension,
                type: file.type,
                createdAt: file.createdAt
            };
        });

        return response.status(200).json({
            data: mappedFiles,
            current_page: page,
            last_page: Math.ceil(total / limit),
            total: total
        });
    } catch (error) {
        console.error('getUploadedFiles error:', error);
        return response.status(500).json({ msg: error.message });
    }
};