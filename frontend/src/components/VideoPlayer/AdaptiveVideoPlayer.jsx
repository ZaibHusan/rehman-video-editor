import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import Hls from 'hls.js/light';
import {
  formatVideoTime,
  getNetworkProfile,
  resolveVideoSources,
} from '../../utils/cloudinaryMedia.js';
import './VideoPlayer.css';

/**
 * High-Performance Production Adaptive HLS Video Player
 * - Adaptive Bitrate Streaming (HLS .m3u8 via hls.js/light on MSE browsers + native HLS on Safari/iOS).
 * - Automatic quality adjustment matched to real network speed + manual quality override pill.
 * - Seamless fallback to optimized Cloudinary progressive MP4 or local /media/*.mp4.
 * - Smart buffer capping (prevents unnecessary background megabyte downloads).
 * - Smooth pointer/touch scrubbing, fullscreen (desktop + iOS webkitEnterFullscreen), and error recovery.
 */
export default function AdaptiveVideoPlayer({
  video,
  poster,
  fallbackPoster,
  variant = 'modal', // 'modal' | 'reel'
  active = true,
  preloadOnly = false,
  muted = false,
  onMutedChange,
  loop = true,
  className = '',
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const scrubberRef = useRef(null);
  const bufferTimerRef = useRef(null);
  const tapTimerRef = useRef(null);
  const wantsPlayRef = useRef(Boolean(active && !preloadOnly));
  const onMutedChangeRef = useRef(onMutedChange);

  useEffect(() => {
    onMutedChangeRef.current = onMutedChange;
  }, [onMutedChange]);

  const sources = useMemo(
    () => resolveVideoSources(video, poster, fallbackPoster),
    [video, poster, fallbackPoster]
  );

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [usingFallbackMp4, setUsingFallbackMp4] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPct, setBufferedPct] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubPct, setScrubPct] = useState(0);

  const [levels, setLevels] = useState([]); // [{ index, height, bitrate }]
  const [selectedLevel, setSelectedLevel] = useState(-1); // -1 = Auto ABR
  const [activeAutoHeight, setActiveAutoHeight] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tapFeedback, setTapFeedback] = useState(null); // 'play' | 'pause' | null

  const clearBufferTimer = () => {
    if (bufferTimerRef.current) {
      clearTimeout(bufferTimerRef.current);
      bufferTimerRef.current = null;
    }
  };

  const attemptAutoPlay = useCallback((videoEl) => {
    if (!videoEl || !wantsPlayRef.current) return;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        // Only fall back to muted playback if the browser blocked unmuted autoplay (NotAllowedError).
        // Never mute on AbortError (which occurs normally while segments are still arriving on slow connections).
        if (err?.name === 'NotAllowedError' && !videoEl.muted) {
          videoEl.muted = true;
          onMutedChangeRef.current?.(true);
          videoEl.play().catch(() => {});
        }
      });
    }
  }, []);
  // Fullscreen state listener
  useEffect(() => {
    const onFsChange = () => {
      const fsEl =
        document.fullscreenElement || document.webkitFullscreenElement || null;
      setIsFullscreen(Boolean(fsEl && containerRef.current && containerRef.current.contains(fsEl)) || fsEl === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // Attach HLS or Progressive Media Source
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return undefined;

    let disposed = false;
    let networkRetries = 0;
    let mediaRecoveries = 0;

    const cleanupHls = () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };

    const attachProgressive = (resumeTime = 0) => {
      cleanupHls();
      if (!sources.progressiveUrl) {
        setHasError(true);
        return;
      }
      videoEl.src = sources.progressiveUrl;
      videoEl.preload = preloadOnly ? 'metadata' : 'auto';
      if (resumeTime > 0.2) {
        const onMeta = () => {
          try {
            videoEl.currentTime = resumeTime;
          } catch {
            // Ignore
          }
          videoEl.removeEventListener('loadedmetadata', onMeta);
        };
        videoEl.addEventListener('loadedmetadata', onMeta);
      }
      if (active && !preloadOnly) {
        wantsPlayRef.current = true;
        attemptAutoPlay(videoEl);
      }
    };

    const initStream = () => {
      const net = getNetworkProfile();

      // If non-Cloudinary video or fallback requested, use progressive URL directly
      if (!sources.hlsUrl || usingFallbackMp4) {
        attachProgressive(0);
        return;
      }

      if (Hls && Hls.isSupported()) {
        cleanupHls();
        const hls = new Hls({
          enableWorker: true,
          startLevel: -1, // Fast-start ABR: start nimble, immediately scale up to HD as throughput is measured
          abrEwmaDefaultEstimate: Math.min(net.estimatedBps, 900_000),
          capLevelToPlayerSize: false,
          maxBufferLength: preloadOnly ? 3 : net.isLowBandwidth ? 8 : 14,
          maxMaxBufferLength: preloadOnly ? 4 : 26,
          backBufferLength: 12,
          startFragPrefetch: !preloadOnly && !net.isLowBandwidth,
        });

        hlsRef.current = hls;
        hls.attachMedia(videoEl);

        hls.on(Hls.Events.MEDIA_ATTACHED, () => {
          if (disposed) return;
          hls.loadSource(sources.hlsUrl);
        });

        hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
          if (disposed) return;
          const parsedLevels = (data?.levels || [])
            .map((lvl, index) => {
              const shortEdge =
                lvl.width && lvl.height
                  ? Math.min(lvl.width, lvl.height)
                  : lvl.height || lvl.width || 0;
              return {
                index,
                height: shortEdge,
                bitrate: lvl.bitrate || 0,
              };
            })
            .filter((l) => l.height > 0)
            .sort((a, b) => b.height - a.height);

          setLevels(parsedLevels);
          setSelectedLevel(-1);

          if (active && !preloadOnly) {
            wantsPlayRef.current = true;
            attemptAutoPlay(videoEl);
          }
        });

        hls.on(Hls.Events.FRAG_BUFFERED, () => {
          if (disposed) return;
          if (
            videoEl.readyState < 2 &&
            videoEl.buffered.length > 0 &&
            videoEl.currentTime < videoEl.buffered.start(0)
          ) {
            try {
              videoEl.currentTime = videoEl.buffered.start(0) + 0.01;
            } catch {
              // Ignore seek errors
            }
          }
          if (active && !preloadOnly && wantsPlayRef.current && videoEl.paused) {
            attemptAutoPlay(videoEl);
          }
        });

        hls.on(Hls.Events.LEVEL_SWITCHED, (_evt, data) => {
          if (disposed) return;
          const lvl = hls.levels?.[data.level];
          if (lvl) {
            const shortEdge =
              lvl.width && lvl.height
                ? Math.min(lvl.width, lvl.height)
                : lvl.height || lvl.width || 0;
            if (shortEdge) setActiveAutoHeight(shortEdge);
          }
        });

        hls.on(Hls.Events.ERROR, (_evt, data) => {
          if (disposed || !data?.fatal) return;

          if (data.type === Hls.ErrorTypes.NETWORK_ERROR && networkRetries < 2) {
            networkRetries += 1;
            setTimeout(() => {
              if (!disposed && hlsRef.current === hls) {
                hls.startLoad();
              }
            }, 900 * networkRetries);
            return;
          }

          if (data.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRecoveries < 1) {
            mediaRecoveries += 1;
            hls.recoverMediaError();
            return;
          }

          // Unrecoverable HLS error -> seamlessly switch to progressive MP4 at exact timestamp
          const resumeAt = videoEl.currentTime || 0;
          setUsingFallbackMp4(true);
          attachProgressive(resumeAt);
        });

        return;
      }

      // Safari / iOS native HLS support
      if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        videoEl.src = sources.hlsUrl;
        videoEl.preload = preloadOnly ? 'metadata' : 'auto';
        if (active && !preloadOnly) {
          wantsPlayRef.current = true;
          attemptAutoPlay(videoEl);
        }
        return;
      }

      attachProgressive(0);
    };

    initStream();

    return () => {
      disposed = true;
      clearBufferTimer();
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
      cleanupHls();
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources.hlsUrl, sources.progressiveUrl, usingFallbackMp4, reloadNonce]);

  // Adjust buffer cap dynamically when an adjacent reel becomes the active reel!
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (hlsRef.current) {
      hlsRef.current.config.maxBufferLength = preloadOnly ? 3 : 14;
      hlsRef.current.config.maxMaxBufferLength = preloadOnly ? 4 : 26;
    }

    if (active && !preloadOnly) {
      wantsPlayRef.current = true;
      videoEl.muted = muted;
      // Only trigger play() here once a media source is actually attached
      if (videoEl.currentSrc || videoEl.src || hlsRef.current?.media) {
        attemptAutoPlay(videoEl);
      }
    } else {
      wantsPlayRef.current = false;
      videoEl.pause();
      if (videoEl.readyState >= 1) {
        try {
          videoEl.currentTime = 0;
        } catch {
          // Ignore
        }
      }
    }
  }, [active, preloadOnly, muted, onMutedChange, attemptAutoPlay]);

  const triggerTapFeedback = (kind) => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    setTapFeedback(kind);
    tapTimerRef.current = setTimeout(() => {
      setTapFeedback(null);
    }, 540);
  };

  const togglePlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      wantsPlayRef.current = true;
      attemptAutoPlay(el);
      triggerTapFeedback('play');
    } else {
      wantsPlayRef.current = false;
      el.pause();
      triggerTapFeedback('pause');
    }
  }, [attemptAutoPlay]);

  const toggleMute = useCallback(
    (e) => {
      e?.stopPropagation();
      const el = videoRef.current;
      const next = !muted;
      if (el) el.muted = next;
      onMutedChange?.(next);
    },
    [muted, onMutedChange]
  );

  const cycleQuality = (e) => {
    e.stopPropagation();
    const hls = hlsRef.current;
    if (!hls || levels.length <= 1) return;

    // Cycle: Auto (-1) -> highest -> ... -> lowest -> Auto (-1)
    const sequence = [-1, ...levels.map((l) => l.index)];
    const pos = sequence.indexOf(selectedLevel);
    const nextLvl = sequence[(pos + 1) % sequence.length];
    hls.currentLevel = nextLvl;
    setSelectedLevel(nextLvl);
  };

  const toggleFullscreen = async (e) => {
    e?.stopPropagation();
    const container = containerRef.current;
    const videoEl = videoRef.current;
    if (!container || !videoEl) return;

    try {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        return;
      }

      if (container.requestFullscreen) {
        await container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
      } else if (videoEl.webkitEnterFullscreen) {
        // iOS Safari native video fullscreen support
        videoEl.webkitEnterFullscreen();
      }
    } catch {
      if (videoEl.webkitEnterFullscreen) {
        try {
          videoEl.webkitEnterFullscreen();
        } catch {
          // Ignore
        }
      }
    }
  };

  // Smooth Pointer & Touch Seeking
  const seekFromClientX = useCallback(
    (clientX, commit = false) => {
      const bar = scrubberRef.current;
      const el = videoRef.current;
      if (!bar || !el || !duration) return;
      const rect = bar.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      setScrubPct(ratio * 100);
      if (commit || el.readyState >= 1) {
        try {
          el.currentTime = ratio * duration;
          setCurrentTime(ratio * duration);
        } catch {
          // Ignore
        }
      }
    },
    [duration]
  );

  const handleScrubPointerDown = (e) => {
    e.stopPropagation();
    if (!duration) return;
    setIsScrubbing(true);
    seekFromClientX(e.clientX, true);

    const onMove = (moveEvt) => {
      seekFromClientX(moveEvt.clientX, true);
    };
    const onUp = (upEvt) => {
      seekFromClientX(upEvt.clientX, true);
      setIsScrubbing(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleRetry = (e) => {
    e.stopPropagation();
    setHasError(false);
    setIsBuffering(true);
    setUsingFallbackMp4(false);
    setReloadNonce((n) => n + 1);
  };

  const playedPct = isScrubbing
    ? scrubPct
    : duration > 0
      ? Math.min(100, Math.max(0, (currentTime / duration) * 100))
      : 0;

  const qualityLabel = useMemo(() => {
    if (selectedLevel === -1) {
      if (activeAutoHeight >= 720) return 'Auto·HD';
      if (activeAutoHeight > 0) return `Auto·${activeAutoHeight}p`;
      return sources.isCloudinary ? 'Auto' : 'HD';
    }
    const found = levels.find((l) => l.index === selectedLevel);
    return found ? `${found.height}p` : 'Auto';
  }, [selectedLevel, activeAutoHeight, levels, sources.isCloudinary]);

  return (
    <div ref={containerRef} className={`rehman-avp rehman-avp--${variant} ${className}`.trim()}>
      {/* Poster stays smoothly visible until first frame decodes (zero black flash) */}
      {sources.posterUrl && (
        <img
          src={sources.posterUrl}
          alt=""
          aria-hidden="true"
          className={`rehman-avp__poster ${isReady ? 'is-hidden' : ''}`}
        />
      )}

      <video
        ref={videoRef}
        poster={sources.posterUrl}
        autoPlay={active && !preloadOnly}
        muted={muted}
        loop={loop}
        playsInline
        onClick={togglePlay}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
          if (active && !preloadOnly && wantsPlayRef.current && e.currentTarget.paused) {
            attemptAutoPlay(e.currentTarget);
          }
        }}
        onLoadedData={() => {
          setIsReady(true);
          setHasError(false);
        }}
        onCanPlay={(e) => {
          clearBufferTimer();
          setIsBuffering(false);
          setIsReady(true);
          if (active && !preloadOnly && wantsPlayRef.current && e.currentTarget.paused) {
            attemptAutoPlay(e.currentTarget);
          }
        }}
        onPlaying={() => {
          clearBufferTimer();
          setIsBuffering(false);
          setIsPlaying(true);
          setIsReady(true);
          setHasError(false);
        }}
        onPause={() => {
          clearBufferTimer();
          setIsBuffering(false);
          setIsPlaying(false);
        }}
        onWaiting={() => {
          clearBufferTimer();
          bufferTimerRef.current = setTimeout(() => {
            setIsBuffering(true);
          }, 180);
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (!isScrubbing) {
            setCurrentTime(el.currentTime);
          }
          if (Number.isFinite(el.duration) && el.duration > 0) {
            setDuration(el.duration);
            if (el.buffered.length > 0) {
              const end = el.buffered.end(el.buffered.length - 1);
              setBufferedPct(Math.min(100, (end / el.duration) * 100));
            }
          }
        }}
        onError={() => {
          clearBufferTimer();
          setIsBuffering(false);
          if (sources.hlsUrl && !usingFallbackMp4 && sources.progressiveUrl) {
            setUsingFallbackMp4(true);
            return;
          }
          setHasError(true);
        }}
        className="rehman-avp__video"
      />

      {/* Debounced Buffering Spinner */}
      {isBuffering && !hasError && active && !preloadOnly && (
        <div className="rehman-avp__spinner" aria-label="Buffering video">
          <Loader2 size={22} />
        </div>
      )}

      {/* Center Tap Play/Pause Micro-Animation */}
      {tapFeedback && (
        <div key={String(tapFeedback)} className="rehman-avp__tap-indicator" aria-hidden="true">
          {tapFeedback === 'play' ? <Play size={22} fill="currentColor" /> : <Pause size={22} />}
        </div>
      )}

      {/* Paused Badge for Reel Variant */}
      {variant === 'reel' && isReady && !isPlaying && !isBuffering && !hasError && active && (
        <div className="rehman-avp__paused-badge" aria-hidden="true">
          <Play size={22} fill="currentColor" />
        </div>
      )}

      {/* Graceful Network Error Recovery Overlay */}
      {hasError && (
        <div className="rehman-avp__error" role="alert">
          <p>Connection slow or interrupted while loading this video.</p>
          <button type="button" className="rehman-avp__retry-btn" onClick={handleRetry}>
            <RotateCcw size={13} />
            <span>Tap to Retry</span>
          </button>
        </div>
      )}

      {/* Variant 1: Reels Vertical Snap Feed Controls (Quality + Fullscreen + Bottom Scrubber) */}
      {variant === 'reel' && !preloadOnly && (
        <>
          <div className="rehman-avp__top-tools">
            {levels.length > 1 && (
              <button
                type="button"
                className="rehman-avp__pill-btn"
                onClick={cycleQuality}
                title="Switch video quality (Auto adjusts to internet speed)"
                aria-label={`Video quality ${qualityLabel}`}
              >
                {qualityLabel}
              </button>
            )}
            <button
              type="button"
              className="rehman-avp__pill-btn rehman-avp__pill-btn--icon"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
          </div>

          <div
            ref={scrubberRef}
            role="slider"
            tabIndex={0}
            aria-label="Seek video"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration || 0)}
            aria-valuenow={Math.round(currentTime || 0)}
            onPointerDown={handleScrubPointerDown}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              const el = videoRef.current;
              if (!el || !duration) return;
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                el.currentTime = Math.min(duration, el.currentTime + 3);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                el.currentTime = Math.max(0, el.currentTime - 3);
              }
            }}
            className={`rehman-avp__reel-scrubber ${isScrubbing ? 'is-scrubbing' : ''}`}
          >
            {isScrubbing && (
              <span
                className="rehman-avp__scrub-time"
                style={{ left: `${Math.min(88, Math.max(12, playedPct))}%` }}
              >
                {formatVideoTime((playedPct / 100) * duration)} / {formatVideoTime(duration)}
              </span>
            )}
            <div className="rehman-avp__track">
              <div className="rehman-avp__buffered" style={{ width: `${bufferedPct}%` }} />
              <div className="rehman-avp__played" style={{ width: `${playedPct}%` }} />
              <div className="rehman-avp__thumb" style={{ left: `${playedPct}%` }} />
            </div>
          </div>
        </>
      )}

      {/* Variant 2: Split Video Modal Controls (About Intro & Client Reviews) */}
      {variant === 'modal' && !preloadOnly && (
        <div className="rehman-avp__controls" onClick={(e) => e.stopPropagation()}>
          <div
            ref={scrubberRef}
            role="slider"
            tabIndex={0}
            aria-label="Seek video"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration || 0)}
            aria-valuenow={Math.round(currentTime || 0)}
            onPointerDown={handleScrubPointerDown}
            onKeyDown={(e) => {
              const el = videoRef.current;
              if (!el || !duration) return;
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                el.currentTime = Math.min(duration, el.currentTime + 3);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                el.currentTime = Math.max(0, el.currentTime - 3);
              }
            }}
            className={`rehman-avp__scrubber ${isScrubbing ? 'is-scrubbing' : ''}`}
          >
            <div className="rehman-avp__track">
              <div className="rehman-avp__buffered" style={{ width: `${bufferedPct}%` }} />
              <div className="rehman-avp__played" style={{ width: `${playedPct}%` }} />
              <div className="rehman-avp__thumb" style={{ left: `${playedPct}%` }} />
            </div>
          </div>

          <div className="rehman-avp__bar-row">
            <div className="rehman-avp__bar-left">
              <button
                type="button"
                className="rehman-avp__ctrl-btn"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} fill="currentColor" />}
              </button>

              <button
                type="button"
                className="rehman-avp__ctrl-btn"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute video' : 'Mute video'}
              >
                {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>

              <span className="rehman-avp__time">
                {formatVideoTime(currentTime)} / {formatVideoTime(duration)}
              </span>
            </div>

            <div className="rehman-avp__bar-right">
              {sources.isCloudinary && (
                <button
                  type="button"
                  className="rehman-avp__q-badge"
                  onClick={cycleQuality}
                  title={
                    levels.length > 1
                      ? 'Tap to switch quality (Auto adapts to internet speed)'
                      : 'Adaptive HLS streaming active'
                  }
                >
                  {qualityLabel}
                </button>
              )}

              <button
                type="button"
                className="rehman-avp__ctrl-btn"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
