import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';

const uploadDir = path.join(__dirname, '../../uploads/avatars');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp'
};

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);

const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const safeExt = MIME_TO_EXTENSION[file.mimetype] || '.jpg';
    cb(null, `avatar-${uniqueSuffix}${safeExt}`);
  }
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const extName = path.extname(file.originalname).toLowerCase();
  const isAllowedExt = ALLOWED_EXTENSIONS.has(extName);
  const isAllowedMime = Object.prototype.hasOwnProperty.call(MIME_TO_EXTENSION, file.mimetype);

  if (isAllowedExt && isAllowedMime) {
    return cb(null, true);
  }

  const invalidTypeError = new Error(
    'Solo i file immagine (JPEG, PNG, GIF, WEBP) sono consentiti!'
  ) as Error & { status?: number };
  invalidTypeError.status = 400;
  return cb(invalidTypeError);
};

export const uploadAvatarMiddleware = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // Max 2MB
  fileFilter
});

export default uploadAvatarMiddleware;
