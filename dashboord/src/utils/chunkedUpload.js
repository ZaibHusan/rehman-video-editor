import { resolveBackendUrl } from '../api/axiosInstance.js';
import { getUploadSignatureApi } from '../api/cmsApi.js';

const DEFAULT_CHUNK_SIZE = 6 * 1024 * 1024; // 6 MB (> Cloudinary 5 MB minimum chunk requirement)
const MAX_CHUNK_RETRIES = 4;
const RETRY_DELAYS_MS = [1200, 2500, 5000, 8000];
const TICKET_REFRESH_MS = 45 * 60 * 1000;
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const STALL_MS = 90_000;
const RESPONSE_WAIT_MS = 180_000;
const COMPLETED_CACHE_KEY = 'rehman_completed_uploads_v1';
const CHUNK_SESSION_PREFIX = 'rehman_chunk_session_v1:';

const memoryCompletedCache = new Map();
const inFlightUploads = new Map();

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatSpeed(bytesPerSec) {
  if (!Number.isFinite(bytesPerSec) || bytesPerSec <= 0) return '';
  const mbps = bytesPerSec / (1024 * 1024);
  if (mbps >= 1) return `${mbps.toFixed(1)} MB/s`;
  const kbps = bytesPerSec / 1024;
  return `${Math.max(1, Math.round(kbps))} KB/s`;
}

export function formatEta(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '';
  if (seconds < 1) return '< 1s left';
  const rounded = Math.ceil(seconds);
  if (rounded < 60) return `~${rounded}s left`;
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return secs > 0 ? `~${mins}m ${secs}s left` : `~${mins}m left`;
}

/**
 * Generates a fast, deterministic fingerprint for a File + target folder
 * using WebCrypto SHA-256 over head & tail 128 KB slices + metadata.
 */
export async function computeFileFingerprint(file, folder = 'rehman-portfolio/cms') {
  const meta = `${folder}::${file.size}::${file.type}`;
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return btoa(encodeURIComponent(`${meta}::${file.name}`)).replace(/[^a-zA-Z0-9]/g, '').slice(0, 48);
  }

  try {
    const sampleSize = 128 * 1024;
    const headBuf = await file.slice(0, Math.min(sampleSize, file.size)).arrayBuffer();
    const tailStart = Math.max(0, file.size - sampleSize);
    const tailBuf = tailStart > 0 ? await file.slice(tailStart, file.size).arrayBuffer() : new ArrayBuffer(0);
    const metaBytes = new TextEncoder().encode(meta);

    const combined = new Uint8Array(metaBytes.length + headBuf.byteLength + tailBuf.byteLength);
    combined.set(metaBytes, 0);
    combined.set(new Uint8Array(headBuf), metaBytes.length);
    combined.set(new Uint8Array(tailBuf), metaBytes.length + headBuf.byteLength);

    const digest = await crypto.subtle.digest('SHA-256', combined);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 40);
  } catch {
    return btoa(encodeURIComponent(meta)).replace(/[^a-zA-Z0-9]/g, '').slice(0, 48);
  }
}

function readCompletedCache(fingerprint) {
  const mem = memoryCompletedCache.get(fingerprint);
  if (mem && Date.now() - mem.savedAt < 2 * 60 * 60 * 1000) {
    return mem.result;
  }
  try {
    const raw = sessionStorage.getItem(COMPLETED_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    const entry = map?.[fingerprint];
    if (entry && Date.now() - entry.savedAt < 2 * 60 * 60 * 1000) {
      memoryCompletedCache.set(fingerprint, entry);
      return entry.result;
    }
  } catch {
    // Ignore storage read issues
  }
  return null;
}

function writeCompletedCache(fingerprint, result) {
  const entry = { result, savedAt: Date.now() };
  memoryCompletedCache.set(fingerprint, entry);
  try {
    const raw = sessionStorage.getItem(COMPLETED_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[fingerprint] = entry;
    sessionStorage.setItem(COMPLETED_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function evictCompletedUploadByPublicId(publicId) {
  if (!publicId) return;
  for (const [fp, entry] of memoryCompletedCache.entries()) {
    if (entry?.result?.publicId === publicId) {
      memoryCompletedCache.delete(fp);
    }
  }
  try {
    const raw = sessionStorage.getItem(COMPLETED_CACHE_KEY);
    if (!raw) return;
    const map = JSON.parse(raw);
    for (const [fp, entry] of Object.entries(map)) {
      if (entry?.result?.publicId === publicId) {
        delete map[fp];
      }
    }
    sessionStorage.setItem(COMPLETED_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

function readChunkSession(fingerprint) {
  try {
    const raw = sessionStorage.getItem(`${CHUNK_SESSION_PREFIX}${fingerprint}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() - (parsed.updatedAt ?? parsed.createdAt) > SESSION_TTL_MS) {
      sessionStorage.removeItem(`${CHUNK_SESSION_PREFIX}${fingerprint}`);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeChunkSession(fingerprint, session) {
  try {
    sessionStorage.setItem(`${CHUNK_SESSION_PREFIX}${fingerprint}`, JSON.stringify({ ...session, updatedAt: Date.now() }));
  } catch {
    // Ignore storage errors
  }
}

function clearChunkSession(fingerprint) {
  try {
    sessionStorage.removeItem(`${CHUNK_SESSION_PREFIX}${fingerprint}`);
  } catch {
    // Ignore
  }
}

function humanizeCloudinaryError(rawMessage, fileSize) {
  const msg = String(rawMessage || '');
  const maxMatch = msg.match(/Maximum is (\d+)/i);
  if (maxMatch) {
    const maxMb = Math.round(Number(maxMatch[1]) / (1024 * 1024));
    const gotMb = (fileSize / (1024 * 1024)).toFixed(1);
    return `This file is ${gotMb} MB, which exceeds your Cloudinary plan limit of ${maxMb} MB per video. Export in 1080p H.264 (~25–90 MB) or upgrade your Cloudinary plan.`;
  }
  return msg || 'Upload interrupted. Check your internet connection and tap Resume.';
}

function waitForOnlineOrDelay(delayMs, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const err = new Error('Upload stopped');
      err.code = 'ABORTED';
      return reject(err);
    }

    let timer = null;
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', onOnline);
      }
      signal?.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      cleanup();
      const err = new Error('Upload stopped');
      err.code = 'ABORTED';
      reject(err);
    };

    const onOnline = () => {
      cleanup();
      resolve();
    };

    signal?.addEventListener('abort', onAbort, { once: true });

    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const waitTime = isOffline ? Math.max(delayMs, 30000) : delayMs;

    if (isOffline && typeof window !== 'undefined') {
      window.addEventListener('online', onOnline, { once: true });
    }

    timer = setTimeout(() => {
      cleanup();
      resolve();
    }, waitTime);
  });
}

function sendSingleChunkXhr({
  ticket,
  uploadId,
  chunkBlob,
  fileName,
  mimeType,
  startByte,
  endByte,
  totalBytes,
  onChunkProgress,
  registerXhr,
}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    registerXhr(xhr);

    const isCloudinary = ticket.mode === 'cloudinary';
    const endpoint = isCloudinary
      ? `https://api.cloudinary.com/v1_1/${ticket.cloudName}/${ticket.resourceType}/upload`
      : `${resolveBackendUrl().replace(/\/+$/, '')}/cms/upload-chunk`;

    xhr.open('POST', endpoint, true);
    if (!isCloudinary) {
      xhr.withCredentials = true;
    } else {
      xhr.setRequestHeader('X-Unique-Upload-Id', uploadId);
      xhr.setRequestHeader('Content-Range', `bytes ${startByte}-${endByte - 1}/${totalBytes}`);
    }

    // A chunk may take many minutes on mobile. Only an idle transfer should time out.
    let idleTimer;
    let lastLoaded = 0;
    let stalled = false;
    const armTimer = (delay) => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        stalled = true;
        xhr.abort();
      }, delay);
    };
    xhr.onloadend = () => clearTimeout(idleTimer);
    xhr.upload.onprogress = (evt) => {
      if (evt.loaded <= lastLoaded) return;
      lastLoaded = evt.loaded;
      armTimer(STALL_MS);
      // XHR counts multipart fields and headers too. Report file bytes only.
      const ratio = evt.lengthComputable && evt.total > 0 ? evt.loaded / evt.total : 0;
      const bytes = ratio ? Math.round(chunkBlob.size * ratio) : evt.loaded;
      onChunkProgress(Math.min(bytes, chunkBlob.size));
    };
    xhr.upload.onload = () => armTimer(RESPONSE_WAIT_MS);

    xhr.onload = () => {
      let json;
      try {
        json = JSON.parse(xhr.responseText || '{}');
      } catch {
        json = null;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        return resolve(json || {});
      }

      const rawMsg =
        json?.error?.message || json?.message || `Upload server returned HTTP ${xhr.status}`;
      const err = new Error(humanizeCloudinaryError(rawMsg, totalBytes));
      err.status = xhr.status;
      // Permanent client errors (400/401/403/413) should not waste retries unless 408/429
      err.retryable = xhr.status >= 500 || xhr.status === 408 || xhr.status === 429;
      return reject(err);
    };

    xhr.onerror = () => {
      const err = new Error('Network connection dropped while uploading chunk.');
      err.retryable = true;
      reject(err);
    };

    xhr.onabort = () => {
      const err = new Error(stalled ? 'No upload progress. Check your connection and retry.' : 'Upload aborted');
      err.retryable = stalled;
      if (!stalled) err.code = 'ABORTED';
      reject(err);
    };

    const fd = new FormData();
    if (isCloudinary) {
      fd.append('file', chunkBlob, fileName);
      fd.append('api_key', ticket.apiKey);
      fd.append('timestamp', String(ticket.timestamp));
      fd.append('signature', ticket.signature);
      fd.append('folder', ticket.folder);
      if (ticket.eager) fd.append('eager', ticket.eager);
      if (ticket.eagerAsync) fd.append('eager_async', String(ticket.eagerAsync));
    } else {
      fd.append('chunk', chunkBlob, fileName);
      fd.append('uploadId', uploadId);
      fd.append('startByte', String(startByte));
      fd.append('totalBytes', String(totalBytes));
      fd.append('mimeType', mimeType);
    }

    xhr.send(fd);
    armTimer(STALL_MS);
  });
}

function normalizeFinalResult(raw, ticket) {
  if (ticket.mode !== 'cloudinary') {
    const data = raw?.data || raw;
    return {
      url: data.url,
      publicId: data.publicId,
      hlsUrl: data.hlsUrl || '',
      previewUrl: data.previewUrl || data.url,
      posterUrl: data.posterUrl || '',
    };
  }

  const secureUrl = raw.secure_url || raw.url || '';
  const isVideo = ticket.resourceType === 'video';
  const optimizedUrl = isVideo
    ? secureUrl.replace('/video/upload/', '/video/upload/f_auto:video,q_auto,vc_auto/').replace(/\.(mov|webm|mkv|m4v)$/i, '.mp4')
    : secureUrl.replace('/image/upload/', '/image/upload/f_auto,q_auto/');

  const hlsUrl =
    raw.playback_url ||
    (isVideo
      ? secureUrl
          .replace('/video/upload/', '/video/upload/sp_auto/')
          .replace(/\.[a-z0-9]{2,5}$/i, '.m3u8')
      : '');

  const posterUrl = isVideo
    ? secureUrl
        .replace('/video/upload/', '/video/upload/so_auto,f_auto,q_auto,w_720,c_limit/')
        .replace(/\.[a-z0-9]{2,5}$/i, '.jpg')
    : '';

  return {
    url: optimizedUrl,
    publicId: raw.public_id,
    hlsUrl,
    posterUrl,
    bytes: raw.bytes,
    duration: raw.duration,
    width: raw.width,
    height: raw.height,
  };
}

/**
 * Creates a controllable chunked & resumable upload task.
 * Supports:
 * - 6 MB chunks directly to Cloudinary (zero backend RAM/CPU load)
 * - Automatic exponential-backoff retries & offline recovery
 * - Pause, Resume (from last completed chunk), and Cancel
 * - Duplicate file upload prevention via SHA-256 head/tail fingerprint cache
 * - Real-time moving-window speed (MB/s / KB/s) and ETA
 */
export function createChunkedUploadTask({
  file,
  folder = 'rehman-portfolio/cms',
  onProgress,
  bypassDedupCache = false,
}) {
  let activeXhr = null;
  let abortCtrl = new AbortController();
  let stopReason = null; // 'paused' | 'cancelled' | null
  let fingerprintCache = '';

  const emit = (patch) => {
    if (typeof onProgress === 'function') {
      onProgress(patch);
    }
  };

  const run = async () => {
    stopReason = null;
    abortCtrl = new AbortController();

    const fingerprint =
      fingerprintCache || (await computeFileFingerprint(file, folder));
    fingerprintCache = fingerprint;

    // 1. Duplicate Upload Prevention: reuse identical already-uploaded file in this session
    if (!bypassDedupCache) {
      const cachedResult = readCompletedCache(fingerprint);
      if (cachedResult?.url) {
        emit({
          phase: 'processing',
          percent: 99,
          uploadedBytes: file.size,
          totalBytes: file.size,
          speedBps: 0,
          speedLabel: 'Instant (already uploaded)',
          etaLabel: '',
          reusedDuplicate: true,
        });
        return cachedResult;
      }

      if (inFlightUploads.has(fingerprint)) {
        return inFlightUploads.get(fingerprint);
      }
    }

    const executionPromise = (async () => {
      // 2. Restore existing resumable chunk session or create a new signed upload ticket
      let session = readChunkSession(fingerprint);
      const requestTicket = async () => {
        const sigRes = await getUploadSignatureApi({
          mimeType: file.type || 'video/mp4',
          fileSize: file.size,
          fileName: file.name,
          folder,
        });
        if (stopReason) throw Object.assign(new Error('Upload stopped'), { code: stopReason.toUpperCase() });
        return sigRes.data.data;
      };
      if (!session?.ticket) {
        const ticket = await requestTicket();
        const uploadId = `rehman-${fingerprint.slice(0, 18)}-${Date.now().toString(36)}`;
        session = {
          uploadId,
          uploadedBytes: 0,
          ticket,
          createdAt: Date.now(),
        };
        writeChunkSession(fingerprint, session);
      }

      const { uploadId } = session;
      let ticket = session.ticket;
      const chunkSize = ticket.chunkSize || DEFAULT_CHUNK_SIZE;
      const totalBytes = file.size;
      const totalChunks = Math.max(1, Math.ceil(totalBytes / chunkSize));

      // Align resume offset strictly to chunk boundaries
      let confirmedBytes = Math.min(
        totalBytes,
        Math.floor((session.uploadedBytes || 0) / chunkSize) * chunkSize
      );

      // Rolling speed estimator samples: [{ time, bytes }]
      const speedSamples = [{ time: performance.now(), bytes: confirmedBytes }];
      let smoothedSpeedBps = 0;

      const reportTelemetry = (inChunkLoaded, extra = {}) => {
        const currentBytes = Math.min(totalBytes, confirmedBytes + inChunkLoaded);
        const now = performance.now();
        speedSamples.push({ time: now, bytes: currentBytes });
        while (speedSamples.length > 2 && now - speedSamples[0].time > 3200) {
          speedSamples.shift();
        }

        const oldest = speedSamples[0];
        const dtSec = (now - oldest.time) / 1000;
        if (dtSec >= 0.25 && currentBytes > oldest.bytes) {
          const instantBps = (currentBytes - oldest.bytes) / dtSec;
          smoothedSpeedBps =
            smoothedSpeedBps > 0
              ? smoothedSpeedBps * 0.65 + instantBps * 0.35
              : instantBps;
        }

        const remainingBytes = Math.max(0, totalBytes - currentBytes);
        const etaSec =
          smoothedSpeedBps > 1024 ? remainingBytes / smoothedSpeedBps : NaN;
        const rawPct = totalBytes > 0 ? Math.round((currentBytes / totalBytes) * 100) : 0;

        emit({
          phase: 'uploading',
          percent: Math.min(99, rawPct),
          confirmedBytes,
          uploadedBytes: currentBytes,
          totalBytes,
          uploadedLabel: `${formatBytes(currentBytes)} / ${formatBytes(totalBytes)}`,
          speedBps: smoothedSpeedBps,
          speedLabel: formatSpeed(smoothedSpeedBps),
          etaSeconds: etaSec,
          etaLabel: formatEta(etaSec),
          chunkIndex: Math.min(totalChunks, Math.floor(confirmedBytes / chunkSize) + 1),
          totalChunks,
          retryAttempt: 0,
          statusNote: '',
          ...extra,
        });
      };

      reportTelemetry(0, {
        statusNote:
          confirmedBytes > 0
            ? `Resumed from ${formatBytes(confirmedBytes)}`
            : '',
      });

      let finalRawResponse = null;

      while (confirmedBytes < totalBytes) {
        if (stopReason) {
          const err = new Error(stopReason === 'paused' ? 'Upload paused' : 'Upload cancelled');
          err.code = stopReason.toUpperCase();
          throw err;
        }

        const startByte = confirmedBytes;
        const endByte = Math.min(totalBytes, startByte + chunkSize);
        const chunkBlob = file.slice(startByte, endByte, file.type || 'application/octet-stream');
        const currentChunkNum = Math.floor(startByte / chunkSize) + 1;

        let attempt = 0;
        let chunkDone = false;

        while (!chunkDone) {
          try {
            // Renew authorization between chunks without discarding the confirmed offset.
            if (ticket.mode === 'cloudinary' && Date.now() - session.createdAt >= TICKET_REFRESH_MS) {
              const next = await requestTicket();
              if (next.mode !== ticket.mode || next.cloudName !== ticket.cloudName ||
                  next.folder !== ticket.folder || next.resourceType !== ticket.resourceType) {
                clearChunkSession(fingerprint);
                throw Object.assign(new Error('Upload destination changed. Please restart.'), { retryable: false });
              }
              ticket = next;
              session.ticket = next;
              session.createdAt = Date.now();
              writeChunkSession(fingerprint, session);
            }
            const resp = await sendSingleChunkXhr({
              ticket,
              uploadId,
              chunkBlob,
              fileName: file.name,
              mimeType: file.type || 'video/mp4',
              startByte,
              endByte,
              totalBytes,
              registerXhr: (xhr) => {
                activeXhr = xhr;
              },
              onChunkProgress: (loaded) => {
                reportTelemetry(loaded);
              },
            });

            activeXhr = null;
            if (endByte === totalBytes && !normalizeFinalResult(resp, ticket).url) {
              throw new Error('The upload was not confirmed. Retrying the final part.');
            }
            confirmedBytes = endByte;
            session.uploadedBytes = confirmedBytes;
            writeChunkSession(fingerprint, session);
            finalRawResponse = resp;
            chunkDone = true;
          } catch (err) {
            activeXhr = null;

            if (stopReason === 'paused') {
              const pauseErr = new Error('Upload paused.');
              pauseErr.code = 'PAUSED';
              throw pauseErr;
            }
            if (stopReason === 'cancelled') {
              clearChunkSession(fingerprint);
              const cancelErr = new Error('Upload cancelled.');
              cancelErr.code = 'CANCELLED';
              throw cancelErr;
            }

            const canRetry = err.retryable !== false && attempt < MAX_CHUNK_RETRIES;
            if (!canRetry) {
              if (err.status === 401 || err.status === 403 || err.status === 400 || err.status === 413) {
                clearChunkSession(fingerprint);
              }
              throw err;
            }

            attempt += 1;
            const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
            const delayMs = RETRY_DELAYS_MS[Math.min(attempt - 1, RETRY_DELAYS_MS.length - 1)];

            reportTelemetry(0, {
              phase: 'retrying',
              speedLabel: '',
              etaLabel: '',
              retryAttempt: attempt,
              maxRetries: MAX_CHUNK_RETRIES,
              chunkIndex: currentChunkNum,
              totalChunks,
              statusNote: isOffline
                ? `No internet connection — waiting to auto-resume chunk ${currentChunkNum}/${totalChunks}...`
                : `Connection unstable — retrying chunk ${currentChunkNum}/${totalChunks} (attempt ${attempt}/${MAX_CHUNK_RETRIES})...`,
            });

            await waitForOnlineOrDelay(delayMs, abortCtrl.signal);
            // Reset speed baseline after retry pause so speed reading stays accurate
            smoothedSpeedBps = 0;
            speedSamples.length = 0;
            speedSamples.push({ time: performance.now(), bytes: confirmedBytes });
          }
        }
      }

      emit({
        phase: 'processing',
        percent: 99,
        uploadedBytes: totalBytes,
        totalBytes,
        uploadedLabel: `${formatBytes(totalBytes)} / ${formatBytes(totalBytes)}`,
        speedLabel: '',
        etaLabel: '',
        statusNote: 'Upload received. Saving changes…',
      });

      clearChunkSession(fingerprint);
      const normalized = normalizeFinalResult(finalRawResponse || {}, ticket);
      writeCompletedCache(fingerprint, normalized);
      return normalized;
    })();

    inFlightUploads.set(fingerprint, executionPromise);
    try {
      return await executionPromise;
    } catch (error) {
      if (stopReason) error.code = stopReason.toUpperCase();
      throw error;
    } finally {
      inFlightUploads.delete(fingerprint);
    }
  };

  const pause = () => {
    stopReason = 'paused';
    abortCtrl.abort();
    if (activeXhr) {
      activeXhr.abort();
      activeXhr = null;
    }
  };

  const cancel = () => {
    stopReason = 'cancelled';
    abortCtrl.abort();
    if (activeXhr) {
      activeXhr.abort();
      activeXhr = null;
    }
    if (fingerprintCache) {
      clearChunkSession(fingerprintCache);
    }
  };

  return {
    run,
    pause,
    cancel,
  };
}
