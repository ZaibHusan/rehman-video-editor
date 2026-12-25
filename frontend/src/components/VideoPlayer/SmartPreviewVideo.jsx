import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getNetworkProfile,
  resolveVideoSources,
  warmHlsStream,
} from '../../utils/cloudinaryMedia.js';
import './VideoPlayer.css';

/**
 * Intelligent Lazy-Loaded Card & Hero Phone Video Preview Component
 * - Uses 480p muted preview rendition on Cloudinary (~80% less bandwidth than full HD).
 * - Defers video attachment until near viewport via IntersectionObserver.
 * - Pauses automatically when scrolled out of view to save CPU, battery, and bandwidth.
 * - Pre-warms Adaptive HLS (.m3u8) manifest on hover/touch intent for instant modal playback.
 */
export default function SmartPreviewVideo({
  video,
  poster,
  fallbackPoster,
  mode = 'hover-preview', // 'autoplay-viewport' | 'hover-preview'
  eager = false,
  className = '',
}) {
  const videoRef = useRef(null);
  const sources = useMemo(
    () => resolveVideoSources(video, poster, fallbackPoster),
    [video, poster, fallbackPoster]
  );

  const [nearViewport, setNearViewport] = useState(
    () => eager || typeof IntersectionObserver === 'undefined'
  );
  const [inViewport, setInViewport] = useState(() => eager);
  const [hoverRequested, setHoverRequested] = useState(false);

  // 1. Observe proximity (240px rootMargin) & active visibility
  useEffect(() => {
    const el = videoRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const proximityObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          proximityObserver.disconnect();
        }
      },
      { rootMargin: '240px 0px' }
    );
    proximityObserver.observe(el);

    let activeObserver = null;
    if (mode === 'autoplay-viewport') {
      activeObserver = new IntersectionObserver(
        ([entry]) => {
          setInViewport(entry.isIntersecting);
        },
        { threshold: 0.12 }
      );
      activeObserver.observe(el);
    }

    return () => {
      proximityObserver.disconnect();
      activeObserver?.disconnect();
    };
  }, [mode]);

  const net = getNetworkProfile();
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isCoarseTouchOnly =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(hover: none) and (pointer: coarse)').matches;

  // Decide whether the `<video>` element should attach `src`
  const shouldAttachSrc =
    mode === 'autoplay-viewport'
      ? nearViewport && !net.saveData && !prefersReducedMotion
      : hoverRequested || (nearViewport && !net.isLowBandwidth && !isCoarseTouchOnly);

  // 2. Autoplay / pause lifecycle for HeroPhones ('autoplay-viewport')
  useEffect(() => {
    if (mode !== 'autoplay-viewport') return undefined;
    const el = videoRef.current;
    if (!el || !shouldAttachSrc) return undefined;

    if (inViewport) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
    return undefined;
  }, [mode, inViewport, shouldAttachSrc, sources.previewUrl]);

  const handleMouseEnter = () => {
    warmHlsStream(video);
    if (mode !== 'hover-preview') return;
    if (net.saveData || prefersReducedMotion) return;

    if (!hoverRequested) {
      setHoverRequested(true);
    }

    const el = videoRef.current;
    if (el) {
      // Allow React a microtask if `src` was just attached on hover
      queueMicrotask(() => {
        el.play().catch(() => {});
      });
    }
  };

  const handleMouseLeave = () => {
    if (mode !== 'hover-preview') return;
    const el = videoRef.current;
    if (el) {
      el.pause();
      if (el.readyState >= 1) {
        try {
          el.currentTime = 0;
        } catch {
          // Ignore seek before metadata
        }
      }
    }
  };

  const handleTouchStart = () => {
    warmHlsStream(video);
  };

  return (
    <video
      ref={videoRef}
      src={shouldAttachSrc ? sources.previewUrl : undefined}
      poster={sources.posterUrl}
      muted
      loop
      playsInline
      preload={
        !shouldAttachSrc
          ? 'none'
          : mode === 'autoplay-viewport' && inViewport
            ? 'auto'
            : 'metadata'
      }
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      style={
        sources.posterUrl
          ? { backgroundImage: `url("${sources.posterUrl}")` }
          : undefined
      }
      className={`rehman-smart-preview ${className}`.trim()}
    />
  );
}
