import { useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/whatsapp.js';
import './Modals.css';

export default function SplitVideoModal({ modalData, brand, onClose, onTrack }) {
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
    `Hi Rehman! I watched "${modalData.title}" and would like to discuss a project.`
  );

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

        {/* Left Smartphone Bezel Video */}
        <div className="rehman-split-modal__phone-col">
          <div className="rehman-split-modal__phone">
            <video
              src={modalData.videoUrl}
              poster={modalData.posterUrl}
              preload="auto"
              controls
              autoPlay
              loop
              playsInline
            />
          </div>
        </div>

        {/* Right Info Panel */}
        <div className="rehman-split-modal__info-col">
          {modalData.tag && <span className="rehman-split-modal__tag">{modalData.tag}</span>}
          <h3 className="rehman-split-modal__title" data-intro={modalData.tag === 'Intro' || undefined}>
            {modalData.title}
          </h3>
          {modalData.subtitle && (
            <p className="rehman-split-modal__subtitle">{modalData.subtitle}</p>
          )}
          {modalData.quote && <p className="rehman-split-modal__quote">{modalData.quote}</p>}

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
        </div>
      </div>
    </div>
  );
}
