import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'all');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const fileNameGenerator = (file) => {
    const uniqueSuffix = crypto.randomBytes(16).toString('hex');
    const extension = path.extname(file.originalname);
    return uniqueSuffix + extension;
};

const localStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, UPLOAD_DIR);
    },
    filename: function (req, file, cb) {
        cb(null, fileNameGenerator(file));
    }
});

const s3Storage = multer.memoryStorage();

const storage =
    process.env.FILESYSTEM_DRIVER === 's3'
        ? s3Storage
        : localStorage;

export { fileNameGenerator };

export default multer({ storage });