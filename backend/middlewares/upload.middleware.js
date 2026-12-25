import multer from 'multer';
import { ALLOWED_IMAGE_MIMES, ALLOWED_VIDEO_MIMES } from '../utils/cloudinary.util.js';

const ALLOWED_MEDIA_MIMES = new Set([...ALLOWED_IMAGE_MIMES, ...ALLOWED_VIDEO_MIMES]);

export const uploadImageMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) return cb(null, true);
    return cb(new Error('Only JPG, PNG, WebP, SVG, AVIF, or HEIC images up to 10MB are allowed.'));
  },
});

export const uploadMediaMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 120 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MEDIA_MIMES.has(file.mimetype)) return cb(null, true);
    return cb(new Error('Only images or HD MP4/MOV/WebM videos are allowed.'));
  },
});

export const uploadChunkMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 },
});
