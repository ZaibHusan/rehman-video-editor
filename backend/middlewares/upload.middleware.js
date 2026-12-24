import multer from 'multer';

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/heic',
  'image/svg+xml',
]);

const ALLOWED_MEDIA_MIMES = new Set([
  ...ALLOWED_IMAGE_MIMES,
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
]);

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
    return cb(new Error('Only images or HD MP4/MOV/WebM videos up to 120MB are allowed.'));
  },
});
