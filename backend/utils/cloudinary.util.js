import fs from 'node:fs/promises';
import path from 'node:path';
import { hosted } from '../config/runtime.js';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';

const LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const LOCAL_CHUNKS_DIR = path.resolve(LOCAL_UPLOADS_DIR, '.chunks');

export const CHUNK_SIZE_BYTES = 6 * 1024 * 1024; // 6 MB (> Cloudinary 5 MB minimum chunk size)
const DEFAULT_MAX_VIDEO_BYTES = Number(process.env.MAX_VIDEO_UPLOAD_MB || 500) * 1024 * 1024;
const DEFAULT_MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export const ALLOWED_UPLOAD_FOLDERS = new Set([
  'rehman-portfolio/media',
  'rehman-portfolio/cms',
  'rehman-portfolio/reels',
  'rehman-portfolio/posters',
  'rehman-portfolio/viral',
  'rehman-portfolio/viral-posters',
  'rehman-portfolio/testimonials',
  'rehman-portfolio/testimonial-posters',
]);

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/heic',
  'image/svg+xml',
]);

export const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
  'video/x-matroska',
]);

const MIME_EXT_MAP = {
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
  'video/x-m4v': 'm4v',
  'video/x-matroska': 'mkv',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
  'image/heic': 'heic',
};

export const VIDEO_EAGER_TRANSFORM =
  'f_auto:video,q_auto:eco,w_480,c_limit,ac_none/mp4|so_auto,f_auto,q_auto,w_720,c_limit/jpg';

const TRANSFORM_SEGMENT_RE =
  /^(?:sp_|so_|eo_|du_|f_|q_|w_|h_|c_|vc_|ac_|br_|dpr_|e_|fl_|ar_|g_|bo_|r_|o_|z_|a_|t_)/i;

let cachedAccountLimits = {
  fetchedAt: 0,
  videoMaxBytes: DEFAULT_MAX_VIDEO_BYTES,
  imageMaxBytes: DEFAULT_MAX_IMAGE_BYTES,
};

async function getEffectiveCloudinaryLimits() {
  if (!isCloudinaryConfigured()) {
    return {
      videoMaxBytes: DEFAULT_MAX_VIDEO_BYTES,
      imageMaxBytes: DEFAULT_MAX_IMAGE_BYTES,
    };
  }

  const now = Date.now();
  if (now - cachedAccountLimits.fetchedAt < 15 * 60 * 1000) {
    return cachedAccountLimits;
  }

  try {
    const usage = await cloudinary.api.usage();
    const videoMaxBytes = Number(usage?.media_limits?.video_max_size_bytes) || DEFAULT_MAX_VIDEO_BYTES;
    const imageMaxBytes = Number(usage?.media_limits?.image_max_size_bytes) || DEFAULT_MAX_IMAGE_BYTES;
    cachedAccountLimits = {
      fetchedAt: now,
      videoMaxBytes,
      imageMaxBytes,
    };
  } catch {
    cachedAccountLimits = {
      ...cachedAccountLimits,
      fetchedAt: now,
    };
  }

  return cachedAccountLimits;
}

/**
 * Parses a Cloudinary delivery URL into { base, resourceType, version, publicId, ext }.
 * Safely strips any existing transformation segments without altering folder paths.
 */
export function parseCloudinaryUrl(url) {
  if (!url || typeof url !== 'string' || !url.includes('res.cloudinary.com/')) {
    return null;
  }

  const cleanUrl = url.split('?')[0].split('#')[0];
  const match = cleanUrl.match(
    /^(https?:\/\/res\.cloudinary\.com\/([^/]+)\/(video|image)\/upload)\/(.+)$/i
  );
  if (!match) return null;

  const [, base, cloudName, resourceType, rest] = match;

  // Case 1: Explicit version segment `/v12345678/` present
  const versionMatch = rest.match(/^(?:.+\/)?(v\d+\/)(.+)$/);
  let version = '';
  let assetTail;

  if (versionMatch) {
    version = versionMatch[1];
    assetTail = versionMatch[2];
  } else {
    // Case 2: No version segment; strip leading transformation segments
    const parts = rest.split('/');
    let idx = 0;
    while (
      idx < parts.length - 1 &&
      (parts[idx].includes(',') || TRANSFORM_SEGMENT_RE.test(parts[idx]))
    ) {
      idx += 1;
    }
    assetTail = parts.slice(idx).join('/');
  }

  const extMatch = assetTail.match(/^(.+?)\.([a-z0-9]{2,5})$/i);
  const publicId = extMatch ? extMatch[1] : assetTail;
  const ext = extMatch ? extMatch[2].toLowerCase() : '';

  if (!publicId) return null;

  return {
    base,
    cloudName,
    resourceType: resourceType.toLowerCase(),
    version,
    publicId,
    ext,
  };
}

export function extractCloudinaryPublicId(url) {
  return parseCloudinaryUrl(url)?.publicId || '';
}

export function optimizeCloudinaryUrl(url, isVideo = false) {
  if (!url || typeof url !== 'string') return url;
  const parsed = parseCloudinaryUrl(url);
  if (!parsed) return url;

  if (isVideo || parsed.resourceType === 'video') {
    return `${parsed.base}/f_auto:video,q_auto,vc_auto/${parsed.version}${parsed.publicId}.mp4`;
  }

  const extSuffix = parsed.ext ? `.${parsed.ext}` : '';
  return `${parsed.base}/f_auto,q_auto/${parsed.version}${parsed.publicId}${extSuffix}`;
}

export function deriveCloudinaryHlsUrl(videoUrl) {
  const parsed = parseCloudinaryUrl(videoUrl);
  if (!parsed || parsed.resourceType !== 'video') return '';
  return `${parsed.base}/sp_auto/${parsed.version}${parsed.publicId}.m3u8`;
}

export function deriveCloudinaryPreviewVideoUrl(videoUrl) {
  const parsed = parseCloudinaryUrl(videoUrl);
  if (!parsed || parsed.resourceType !== 'video') return videoUrl || '';
  return `${parsed.base}/f_auto:video,q_auto:eco,w_480,c_limit,ac_none/${parsed.version}${parsed.publicId}.mp4`;
}

export function deriveCloudinaryVideoPoster(videoUrl) {
  const parsed = parseCloudinaryUrl(videoUrl);
  if (!parsed || parsed.resourceType !== 'video') return '';
  return `${parsed.base}/so_auto,f_auto,q_auto,w_720,c_limit/${parsed.version}${parsed.publicId}.jpg`;
}

export function enrichVideoMedia(videoObj, posterObj) {
  if (!videoObj?.url) return { video: videoObj, poster: posterObj };
  const optimizedUrl = optimizeCloudinaryUrl(videoObj.url, true);
  const hlsUrl = deriveCloudinaryHlsUrl(videoObj.url);
  const previewUrl = deriveCloudinaryPreviewVideoUrl(videoObj.url);
  const autoPoster = deriveCloudinaryVideoPoster(videoObj.url);

  const enrichedVideo = {
    ...videoObj,
    url: optimizedUrl,
    ...(hlsUrl ? { hlsUrl } : {}),
    ...(previewUrl && previewUrl !== optimizedUrl ? { previewUrl } : {}),
  };

  let enrichedPoster = posterObj;
  const isDefaultPlaceholderPoster =
    !posterObj?.url ||
    posterObj.url === '/media/hero-poster.jpg' ||
    posterObj.url === '/media/intro-poster.jpg' ||
    posterObj.publicId?.startsWith('auto-') ||
    posterObj.publicId?.startsWith('external-') ||
    posterObj.publicId?.startsWith('seed-');

  if (autoPoster && isDefaultPlaceholderPoster) {
    enrichedPoster = {
      url: autoPoster,
      publicId: 'auto-video-poster',
    };
  } else if (posterObj?.url) {
    enrichedPoster = {
      ...posterObj,
      url: optimizeCloudinaryUrl(posterObj.url, false),
    };
  }

  return { video: enrichedVideo, poster: enrichedPoster };
}

export function normalizeTrustedMediaInput({ url, publicId }, isVideo = false) {
  if (!url || typeof url !== 'string') return null;
  const trimmedUrl = url.trim();
  if (!trimmedUrl) return null;

  // Local static or local fallback upload
  if (
    trimmedUrl.startsWith('/media/') ||
    trimmedUrl.startsWith('/uploads/') ||
    /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?\/uploads\//i.test(
      trimmedUrl
    )
  ) {
    return {
      url: trimmedUrl,
      publicId: (publicId || '').trim() || (isVideo ? 'local-video' : 'local-image'),
    };
  }

  // Verify Cloudinary URL belongs to configured cloud (if configured)
  const parsed = parseCloudinaryUrl(trimmedUrl);
  if (!parsed) {
    const err = new Error('Media URL must come from our authorized Cloudinary storage.');
    err.statusCode = 400;
    throw err;
  }

  const expectedCloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (expectedCloud && parsed.cloudName.toLowerCase() !== expectedCloud.toLowerCase()) {
    const err = new Error('Media URL cloud name does not match this project.');
    err.statusCode = 400;
    throw err;
  }

  return {
    url: optimizeCloudinaryUrl(trimmedUrl, isVideo),
    publicId: (publicId || '').trim() || parsed.publicId,
  };
}

export async function createSignedUploadTicket({
  mimeType,
  fileSize,
  folder = 'rehman-portfolio/cms',
}) {
  const safeFolder = ALLOWED_UPLOAD_FOLDERS.has(folder) ? folder : 'rehman-portfolio/cms';
  const isVideo = ALLOWED_VIDEO_MIMES.has(mimeType);
  const isImage = ALLOWED_IMAGE_MIMES.has(mimeType);

  if (!isVideo && !isImage) {
    const err = new Error(
      'Unsupported file format. Please upload MP4, MOV, WebM, M4V video or JPG, PNG, WebP, AVIF, SVG image.'
    );
    err.statusCode = 400;
    throw err;
  }

  const limits = await getEffectiveCloudinaryLimits();
  const maxBytes = isVideo ? limits.videoMaxBytes : limits.imageMaxBytes;

  if (fileSize && fileSize > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    const fileMb = (fileSize / (1024 * 1024)).toFixed(1);
    const err = new Error(
      `File size (${fileMb} MB) exceeds the ${maxMb} MB maximum allowed per ${isVideo ? 'video' : 'image'} on the current storage plan.`
    );
    err.statusCode = 413;
    throw err;
  }

  const resourceType = isVideo ? 'video' : 'image';

  if (!isCloudinaryConfigured()) {
    return {
      mode: 'local-chunked',
      folder: safeFolder,
      resourceType,
      chunkSize: CHUNK_SIZE_BYTES,
      maxBytes,
    };
  }

  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = isVideo
    ? {
        eager: VIDEO_EAGER_TRANSFORM,
        eager_async: 'true',
        folder: safeFolder,
        timestamp,
      }
    : {
        folder: safeFolder,
        timestamp,
      };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET
  );

  return {
    mode: 'cloudinary',
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    timestamp,
    signature,
    folder: safeFolder,
    resourceType,
    ...(isVideo ? { eager: VIDEO_EAGER_TRANSFORM, eagerAsync: 'true' } : {}),
    chunkSize: CHUNK_SIZE_BYTES,
    maxBytes,
  };
}

export async function appendLocalUploadChunk({
  uploadId,
  chunkBuffer,
  startByte,
  totalBytes,
  mimeType,
}) {
  if (hosted) {
    throw Object.assign(new Error('Use the signed Cloudinary upload URL.'), { statusCode: 400 });
  }
  const safeId = String(uploadId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId || safeId.length < 8) {
    const err = new Error('Invalid upload session identifier.');
    err.statusCode = 400;
    throw err;
  }

  const isVideo = mimeType?.startsWith('video/');
  await fs.mkdir(LOCAL_CHUNKS_DIR, { recursive: true });
  const tempPath = path.join(LOCAL_CHUNKS_DIR, `${safeId}.part`);

  const handle = await fs.open(tempPath, startByte === 0 ? 'w' : 'r+').catch(async () => {
    return fs.open(tempPath, 'w');
  });

  try {
    await handle.write(chunkBuffer, 0, chunkBuffer.length, startByte);
  } finally {
    await handle.close();
  }

  const nextOffset = startByte + chunkBuffer.length;
  if (nextOffset < totalBytes) {
    return {
      done: false,
      uploadedBytes: nextOffset,
      totalBytes,
    };
  }

  const ext = MIME_EXT_MAP[mimeType] || (isVideo ? 'mp4' : 'webp');
  const filename = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const finalPath = path.join(LOCAL_UPLOADS_DIR, filename);
  await fs.rename(tempPath, finalPath);

  const port = Number(process.env.PORT) || 9000;
  const baseUrl = process.env.BACKEND_PUBLIC_URL || `http://localhost:${port}`;
  const url = `${baseUrl.replace(/\/+$/, '')}/uploads/${filename}`;

  return {
    done: true,
    url,
    publicId: `localfile-${filename}`,
    hlsUrl: '',
    previewUrl: url,
    posterUrl: '',
  };
}

export async function uploadBufferToCloudinary(buffer, mimetype, folder = 'rehman-portfolio/media') {
  const isVideo = mimetype?.startsWith('video/');
  const safeFolder = ALLOWED_UPLOAD_FOLDERS.has(folder) ? folder : 'rehman-portfolio/media';

  if (!isCloudinaryConfigured()) {
    await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
    const ext = MIME_EXT_MAP[mimetype] || (isVideo ? 'mp4' : 'webp');
    const filename = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    await fs.writeFile(path.join(LOCAL_UPLOADS_DIR, filename), buffer);
    const port = Number(process.env.PORT) || 9000;
    const baseUrl = process.env.BACKEND_PUBLIC_URL || `http://localhost:${port}`;
    const url = `${baseUrl.replace(/\/+$/, '')}/uploads/${filename}`;
    return {
      url,
      publicId: `localfile-${filename}`,
      hlsUrl: '',
      previewUrl: url,
      posterUrl: '',
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: safeFolder,
        resource_type: isVideo ? 'video' : 'image',
        ...(isVideo
          ? {
              eager: [
                {
                  width: 480,
                  crop: 'limit',
                  quality: 'auto:eco',
                  fetch_format: 'auto:video',
                  audio_codec: 'none',
                  format: 'mp4',
                },
                {
                  start_offset: 'auto',
                  width: 720,
                  crop: 'limit',
                  quality: 'auto',
                  fetch_format: 'auto',
                  format: 'jpg',
                },
              ],
              eager_async: true,
            }
          : { transformation: [{ quality: 'auto', fetch_format: 'auto' }] }),
      },
      (err, result) => {
        if (err) return reject(err);
        const optimizedUrl = optimizeCloudinaryUrl(result.secure_url, isVideo);
        return resolve({
          url: optimizedUrl,
          publicId: result.public_id,
          ...(isVideo
            ? {
                hlsUrl: deriveCloudinaryHlsUrl(result.secure_url),
                previewUrl: deriveCloudinaryPreviewVideoUrl(result.secure_url),
                posterUrl: deriveCloudinaryVideoPoster(result.secure_url),
              }
            : {}),
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId, resourceType = 'image', retryAttempt = 0) {
  if (!publicId) return;
  if (publicId.startsWith('localfile-')) {
    if (hosted) return;
    const filename = publicId.replace(/^localfile-/, '');
    await fs.unlink(path.join(LOCAL_UPLOADS_DIR, filename)).catch(() => {});
    return;
  }
  if (
    publicId.startsWith('local-') ||
    publicId.startsWith('seed-') ||
    publicId.startsWith('external-') ||
    publicId.startsWith('auto-') ||
    !isCloudinaryConfigured()
  ) {
    return;
  }
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });
  } catch (err) {
    // Retry once asynchronously if Cloudinary is still finishing eager_async transcode (HTTP 420)
    if (err?.http_code === 420 && retryAttempt < 2) {
      const timer = setTimeout(() => {
        deleteFromCloudinary(publicId, resourceType, retryAttempt + 1).catch(() => {});
      }, 15000);
      if (typeof timer.unref === 'function') timer.unref();
      return;
    }
    console.warn('[Cloudinary] Cleanup warning:', err.message || err);
  }
}
