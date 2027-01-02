import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { greeting, buildWhatsAppUrl } from '../../utils/whatsapp.js';
import { splitHighlightTitle } from '../../utils/highlightTitle.js';
import AdaptiveVideoPlayer from '../VideoPlayer/AdaptiveVideoPlayer.jsx';
import './Modals.css';

export default function SplitVideoModal({ modalData, brand, onClose, onTrack }) {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!modalData) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [modalData, onClose]);

  if (!modalData) return null;

  const waUrl = buildWhatsAppUrl(
    brand?.whatsappNumber,
    `${greeting(brand)} I watched "${modalData.title}" and would like to discuss a project.`
  );

  const playerKey = modalData.video?.url || modalData.videoUrl || modalData.title;
  const isIntro = modalData.tag === 'Intro';
  const introParts = isIntro ? splitHighlightTitle(modalData.title) : null;

  return (
    <div className="rehman-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="rehman-split-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="rehman-modal-close"
          onClick={onClose}
          aria-label="Close video modal"
        >
          <X size={20} />
        </button>

        {/* Left Smartphone Bezel Adaptive HLS Player */}
        <div className="rehman-split-modal__phone-col">
          <div className="rehman-split-modal__phone">
            <AdaptiveVideoPlayer
              key={playerKey}
              video={modalData.video || modalData.videoUrl}
              poster={modalData.poster || modalData.posterUrl}
              variant="modal"
              active
              muted={muted}
              onMutedChange={setMuted}
              loop
            />
          </div>
        </div>

        {/* Right Info Panel */}
        <div className="rehman-split-modal__info-col">
          {modalData.tag && <span className="rehman-split-modal__tag">{modalData.tag}</span>}
          <h3
            className="rehman-split-modal__title"
            data-intro={isIntro || undefined}
          >
            {introParts ? (
              <>
                {introParts.before}
                <span className="rehman-split-modal__intro-hl">{introParts.highlight}</span>
                {introParts.after}
              </>
            ) : (
              modalData.title
            )}
          </h3>
          {modalData.subtitle && (
            <p className="rehman-split-modal__subtitle">{modalData.subtitle}</p>
          )}
          {modalData.quote && <p className="rehman-split-modal__quote">{modalData.quote}</p>}

          {waUrl && (
            <div className="rehman-split-modal__cta">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
                onClick={() =>
                  onTrack?.('contact_whatsapp', `Modal WhatsApp: ${modalData.title}`)
                }
              >
                <MessageCircle size={17} />
                <span>Start a project on WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
