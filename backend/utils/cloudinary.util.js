import fs from 'node:fs/promises';
import path from 'node:path';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';

const LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

const MIME_EXT_MAP = {
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
  'video/x-m4v': 'm4v',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
  'image/heic': 'heic',
};

export function optimizeCloudinaryUrl(url, isVideo = false) {
  if (!url || typeof url !== 'string' || !url.includes('res.cloudinary.com')) return url;
  if (url.includes('/upload/q_auto') || url.includes('/upload/f_auto')) return url;
  const transform = isVideo ? 'f_auto,q_auto:best' : 'f_auto,q_auto';
  return url.replace('/upload/', `/upload/${transform}/`);
}

export function deriveCloudinaryVideoPoster(videoUrl) {
  if (!videoUrl || typeof videoUrl !== 'string' || !videoUrl.includes('res.cloudinary.com')) {
    return '';
  }
  const clean = videoUrl.replace(/\/upload\/(?:[^/]+\/)?(v\d+\/)/, '/upload/so_0.5,f_auto,q_auto/$1');
  return clean.replace(/\.(mp4|mov|webm|mkv|m4v)(\?.*)?$/i, '.jpg');
}

export async function uploadBufferToCloudinary(buffer, mimetype, folder = 'rehman-portfolio/media') {
  const isVideo = mimetype?.startsWith('video/');

  if (!isCloudinaryConfigured()) {
    // Save cleanly to backend/uploads/ instead of multi-MB base64 strings so large HD videos work smoothly even locally
    await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
    const ext = MIME_EXT_MAP[mimetype] || (isVideo ? 'mp4' : 'webp');
    const filename = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    await fs.writeFile(path.join(LOCAL_UPLOADS_DIR, filename), buffer);
    const port = Number(process.env.PORT) || 9000;
    const baseUrl = process.env.BACKEND_PUBLIC_URL || `http://localhost:${port}`;
    return {
      url: `${baseUrl.replace(/\/+$/, '')}/uploads/${filename}`,
      publicId: `localfile-${filename}`,
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: isVideo ? 'video' : 'image',
        ...(isVideo
          ? { eager: [{ quality: 'auto:best', fetch_format: 'auto' }], eager_async: true }
          : { transformation: [{ quality: 'auto', fetch_format: 'auto' }] }),
      },
      (err, result) => {
        if (err) return reject(err);
        return resolve({
          url: optimizeCloudinaryUrl(result.secure_url, isVideo),
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId, resourceType = 'image') {
  if (!publicId) return;
  if (publicId.startsWith('localfile-')) {
    const filename = publicId.replace(/^localfile-/, '');
    await fs.unlink(path.join(LOCAL_UPLOADS_DIR, filename)).catch(() => {});
    return;
  }
  if (publicId.startsWith('local-') || publicId.startsWith('seed-') || !isCloudinaryConfigured()) {
    return;
  }
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.warn('[Cloudinary] Cleanup warning:', err.message);
  }
}
