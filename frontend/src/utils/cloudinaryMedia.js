const TRANSFORM_SEGMENT_RE =
  /^(?:sp_|so_|eo_|du_|f_|q_|w_|h_|c_|vc_|ac_|br_|dpr_|e_|fl_|ar_|g_|bo_|r_|o_|z_|a_|t_)/i;

const warmedManifests = new Set();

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
  const versionMatch = rest.match(/^(?:.+\/)?(v\d+\/)(.+)$/);
  let version = '';
  let assetTail;

  if (versionMatch) {
    version = versionMatch[1];
    assetTail = versionMatch[2];
  } else {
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

export function getHlsUrl(url) {
  const parsed = parseCloudinaryUrl(url);
  if (!parsed || parsed.resourceType !== 'video') return '';
  return `${parsed.base}/sp_auto/${parsed.version}${parsed.publicId}.m3u8`;
}

export function getOptimizedVideoUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const parsed = parseCloudinaryUrl(url);
  if (!parsed || parsed.resourceType !== 'video') return url;
  return `${parsed.base}/f_auto:video,q_auto,vc_auto/${parsed.version}${parsed.publicId}.mp4`;
}

export function getPreviewVideoUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const parsed = parseCloudinaryUrl(url);
  if (!parsed || parsed.resourceType !== 'video') return url;
  return `${parsed.base}/f_auto:video,q_auto:eco,w_480,c_limit,ac_none/${parsed.version}${parsed.publicId}.mp4`;
}

export function getOptimizedPosterUrl(posterUrl, videoUrl, fallbackPoster) {
  if (posterUrl && typeof posterUrl === 'string') {
    const parsedImg = parseCloudinaryUrl(posterUrl);
    if (parsedImg && parsedImg.resourceType === 'image') {
      const extSuffix = parsedImg.ext ? `.${parsedImg.ext}` : '';
      return `${parsedImg.base}/f_auto,q_auto,w_720,c_limit/${parsedImg.version}${parsedImg.publicId}${extSuffix}`;
    }
    return posterUrl;
  }

  const parsedVid = parseCloudinaryUrl(videoUrl);
  if (parsedVid && parsedVid.resourceType === 'video') {
    return `${parsedVid.base}/so_auto,f_auto,q_auto,w_720,c_limit/${parsedVid.version}${parsedVid.publicId}.jpg`;
  }

  return posterUrl || fallbackPoster;
}

/**
 * Resolves all streaming, progressive fallback, preview, and poster URLs
 * from either a CMS media object `{ url, hlsUrl, previewUrl }` or a raw URL string.
 */
export function resolveVideoSources(
  videoInput,
  posterInput,
  fallbackPoster
) {
  const rawVideoUrl = typeof videoInput === 'string' ? videoInput : videoInput?.url || '';
  const rawPosterUrl = typeof posterInput === 'string' ? posterInput : posterInput?.url || '';

  const hlsUrl =
    (typeof videoInput === 'object' && videoInput?.hlsUrl) || getHlsUrl(rawVideoUrl);
  const progressiveUrl = getOptimizedVideoUrl(rawVideoUrl);
  const previewUrl =
    (typeof videoInput === 'object' && videoInput?.previewUrl) ||
    getPreviewVideoUrl(rawVideoUrl);
  const posterUrl = getOptimizedPosterUrl(rawPosterUrl, rawVideoUrl, fallbackPoster);

  return {
    rawVideoUrl,
    hlsUrl,
    progressiveUrl,
    previewUrl,
    posterUrl,
    isCloudinary: Boolean(hlsUrl),
  };
}

export function getNetworkProfile() {
  if (typeof navigator === 'undefined') {
    return {
      saveData: false,
      effectiveType: '4g',
      downlinkMbps: 8,
      estimatedBps: 5_000_000,
      isLowBandwidth: false,
      isSlowNetwork: false,
    };
  }

  const conn =
    navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = Boolean(conn?.saveData);
  const effectiveType = conn?.effectiveType || '4g';
  const downlinkMbps = Number(conn?.downlink) > 0 ? Number(conn.downlink) : 6;
  const isLowBandwidth =
    saveData ||
    effectiveType === 'slow-2g' ||
    effectiveType === '2g' ||
    downlinkMbps < 1.0;
  const isSlowNetwork = isLowBandwidth || effectiveType === '3g' || downlinkMbps < 2.2;

  return {
    saveData,
    effectiveType,
    downlinkMbps,
    estimatedBps: Math.max(250_000, Math.round(downlinkMbps * 1_000_000)),
    isLowBandwidth,
    isSlowNetwork,
  };
}

/**
 * Warms the HLS master playlist & hls.js chunk on user hover/touch intent
 * so opening the player modal starts instantaneously.
 */
export function warmHlsStream(videoInput) {
  const net = getNetworkProfile();
  if (net.isLowBandwidth) return;

  const { hlsUrl } = resolveVideoSources(videoInput);
  if (!hlsUrl) return;

  if (warmedManifests.has(hlsUrl)) return;
  warmedManifests.add(hlsUrl);

  fetch(hlsUrl, { method: 'GET', mode: 'cors', credentials: 'omit' }).catch(() => {
    warmedManifests.delete(hlsUrl);
  });
}

export function formatVideoTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
