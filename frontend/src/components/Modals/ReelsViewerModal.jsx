import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, MessageCircle, Volume2, VolumeX, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/whatsapp.js';
import './Modals.css';

export default function ReelsViewerModal({ viewerState, brand, onClose, onTrack }) {
  const feedRef = useRef(null);
  const videoRefs = useRef([]);
  const [muted, setMuted] = useState(false);

  const list = viewerState?.list || [];
  const initialIndex = viewerState?.initialIndex || 0;
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  const jumpTo = useCallback(
    (nextIdx) => {
      const clamped = Math.min(list.length - 1, Math.max(0, nextIdx));
      setActiveIndex(clamped);
      const el = feedRef.current;
      if (el && el.children[clamped]) {
        el.children[clamped].scrollIntoView({ behavior: 'smooth' });
      }
    },
    [list.length]
  );

  useEffect(() => {
    if (!viewerState) return undefined;
    document.body.style.overflow = 'hidden';

    const timer = setTimeout(() => {
      const container = feedRef.current;
      if (container && container.children[initialIndex]) {
        container.children[initialIndex].scrollIntoView({ behavior: 'instant' });
      }
    }, 20);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = '';
    };
  }, [viewerState, initialIndex]);

  useEffect(() => {
    if (!viewerState) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') jumpTo(activeIndex + 1);
      if (e.key === 'ArrowUp') jumpTo(activeIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewerState, activeIndex, jumpTo, onClose]);

  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === activeIndex) {
        vid.muted = muted;
        vid.play().catch(() => {
          vid.muted = true;
          setMuted(true);
          vid.play().catch(() => {});
        });
      } else {
        vid.pause();
        vid.currentTime = 0;
      }
    });
  }, [activeIndex, muted, list.length]);

  if (!viewerState || list.length === 0) return null;

  const handleScroll = () => {
    const el = feedRef.current;
    if (!el || el.clientHeight === 0) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIndex && idx >= 0 && idx < list.length) {
      setActiveIndex(idx);
    }
  };

  const logoUrl = brand?.logo?.url || '/media/rehman-logo.webp';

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
          const waReelUrl = buildWhatsAppUrl(
            brand?.whatsappNumber,
            `Hi Rehman! Can you edit a reel like "${reel.title}" (${reel.niche}) for me?`
          );

          return (
            <div key={reel._id || idx} className="rehman-reels-slide">
              <div className="rehman-reels-frame">
                <video
                  ref={(el) => {
                    videoRefs.current[idx] = el;
                  }}
                  src={reel.video?.url}
                  poster={reel.poster?.url || '/media/hero-poster.jpg'}
                  preload={Math.abs(idx - activeIndex) <= 1 ? 'auto' : 'metadata'}
                  loop
                  playsInline
                  muted={muted}
                  onClick={(e) => {
                    if (e.currentTarget.paused) e.currentTarget.play().catch(() => {});
                    else e.currentTarget.pause();
                  }}
                />

                <div className="rehman-reels-frame__top">
                  <img src={logoUrl} alt="" width="32" height="32" />
                  <strong>{brand?.name || 'Rehman'}</strong>
                </div>

                <div className="rehman-reels-frame__bottom">
                  <span className="rehman-reels-frame__niche">{reel.niche}</span>
                  <h3 className="rehman-reels-frame__title">{reel.title}</h3>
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
