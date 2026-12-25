import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, MessageCircle, Volume2, VolumeX, X } from 'lucide-react';
import { resolveVideoSources } from '../../utils/cloudinaryMedia.js';
import { greeting, buildWhatsAppUrl } from '../../utils/whatsapp.js';
import AdaptiveVideoPlayer from '../VideoPlayer/AdaptiveVideoPlayer.jsx';
import './Modals.css';

export default function ReelsViewerModal({ viewerState, brand, onClose, onTrack }) {
  const feedRef = useRef(null);
  const programmaticScrollUntilRef = useRef(0);
  const [muted, setMuted] = useState(false);

  const list = viewerState?.list || [];
  const initialIndex = viewerState?.initialIndex || 0;
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  const jumpTo = useCallback(
    (nextIdx) => {
      const clamped = Math.min(list.length - 1, Math.max(0, nextIdx));
      programmaticScrollUntilRef.current = Date.now() + 520;
      setActiveIndex(clamped);
      const el = feedRef.current;
      if (el && el.children[clamped]) {
        el.children[clamped].scrollIntoView({ behavior: 'smooth' });
      }
    },
    [list.length]
  );

  useLayoutEffect(() => {
    if (!viewerState) return undefined;
    document.body.style.overflow = 'hidden';

    const container = feedRef.current;
    if (container && container.children[initialIndex]) {
      container.children[initialIndex].scrollIntoView({ behavior: 'instant' });
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [viewerState, initialIndex]);

  useEffect(() => {
    if (!viewerState) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        jumpTo(activeIndex + 1);
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        jumpTo(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewerState, activeIndex, jumpTo, onClose]);

  if (!viewerState || list.length === 0) return null;

  const handleScroll = () => {
    if (Date.now() < programmaticScrollUntilRef.current) return;
    const el = feedRef.current;
    if (!el || el.clientHeight === 0) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIndex && idx >= 0 && idx < list.length) {
      setActiveIndex(idx);
    }
  };

  const logoUrl = brand?.logo?.url;

  return (
    <div className="rehman-reels-viewer" role="dialog" aria-modal="true" aria-label="Reels player">
      <div className="rehman-reels-viewer__top-btns">
        <button
          type="button"
          className="rehman-vbtn"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        >
          {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
        </button>
        <button
          type="button"
          className="rehman-vbtn"
          onClick={onClose}
          aria-label="Close reel viewer"
        >
          <X size={20} />
        </button>
      </div>

      <div className="rehman-reels-viewer__side-nav">
        <button
          type="button"
          className="rehman-vbtn"
          onClick={() => jumpTo(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous reel"
        >
          <ArrowUp size={19} />
        </button>
        <span className="rehman-reels-viewer__idx">
          {activeIndex + 1}/{list.length}
        </span>
        <button
          type="button"
          className="rehman-vbtn"
          onClick={() => jumpTo(activeIndex + 1)}
          disabled={activeIndex >= list.length - 1}
          aria-label="Next reel"
        >
          <ArrowDown size={19} />
        </button>
      </div>

      <div ref={feedRef} onScroll={handleScroll} className="rehman-reels-feed">
        {list.map((reel, idx) => {
          const distance = Math.abs(idx - activeIndex);
          const shouldMountPlayer = distance <= 1;
          const isCurrent = idx === activeIndex;
          const posterOnlyUrl = !shouldMountPlayer
            ? resolveVideoSources(reel.video, reel.poster).posterUrl
            : '';

          const waReelUrl = buildWhatsAppUrl(
            brand?.whatsappNumber,
            `${greeting(brand)} Can you edit a reel like "${reel.title}" (${reel.niche}) for me?`
          );

          return (
            <div key={reel._id || idx} className="rehman-reels-slide">
              <div className="rehman-reels-frame">
                {shouldMountPlayer ? (
                  <AdaptiveVideoPlayer
                    video={reel.video}
                    poster={reel.poster}
                    variant="reel"
                    active={isCurrent}
                    preloadOnly={!isCurrent}
                    muted={muted}
                    onMutedChange={setMuted}
                    loop
                  />
                ) : (
                  <img
                    src={posterOnlyUrl || undefined}
                    alt=""
                    loading="lazy"
                    className="rehman-reels-poster-only"
                  />
                )}

                <div className="rehman-reels-frame__top">
                  {logoUrl && <img src={logoUrl} alt="" width="32" height="32" />}
                  <strong>{brand?.name}</strong>
                </div>

                <div className="rehman-reels-frame__bottom">
                  <span className="rehman-reels-frame__niche">{reel.niche}</span>
                  <h3 className="rehman-reels-frame__title">{reel.title}</h3>
                  {waReelUrl && (
                    <a
                      href={waReelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rehman-reels-frame__wa"
                      onClick={() =>
                        onTrack?.('contact_whatsapp', `Reel Modal CTA: ${reel.title}`, reel.niche)
                      }
                    >
                      <MessageCircle size={15} />
                      <span>Want a reel like this?</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rehman-reels-viewer__hint">Swipe or press ↑ ↓ for more reels</div>
    </div>
  );
}
