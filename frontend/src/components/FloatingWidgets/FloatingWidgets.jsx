import { useEffect, useState } from 'react';
import { ChevronUp, Send, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/whatsapp.js';
import './FloatingWidgets.css';

const DEFAULT_QUICK_CHIPS = [
  'I need to edit video right now',
  'I need monthly video editing',
  'What is your package pricing?',
];

export default function FloatingWidgets({ brand, whatsappBot, onTrack }) {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [botOpen, setBotOpen] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSendToWhatsApp = (e, overrideText) => {
    if (e) e.preventDefault();
    const finalMsg = (overrideText ?? message).trim();
    if (!finalMsg) return;
    onTrack?.('bot_whatsapp', `Bot Message: ${finalMsg.slice(0, 50)}`);
    const url = buildWhatsAppUrl(brand?.whatsappNumber, finalMsg);
    window.open(url, '_blank', 'noopener,noreferrer');
    setMessage('');
    setBotOpen(false);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onTrack?.('button_click', 'Floating: Scroll To Top');
  };

  const portraitUrl = brand?.portrait?.url || '/media/rehman-portrait.webp';
  const quickChips =
    Array.isArray(whatsappBot?.quickReplies) &&
    whatsappBot.quickReplies.some((c) => typeof c === 'string' && c.trim())
      ? whatsappBot.quickReplies.filter((c) => typeof c === 'string' && c.trim())
      : DEFAULT_QUICK_CHIPS;

  return (
    <div className="rehman-float-wrap">
      {/* Rehman Auto-Greeting WhatsApp Chat Bot Popup */}
      {botOpen && (
        <div className="rehman-bot-popup" role="dialog" aria-label="Chat with Rehman on WhatsApp">
          <div className="rehman-bot-popup__header">
            <div className="rehman-bot-popup__person">
              <div className="rehman-bot-popup__avatar">
                <img src={portraitUrl} alt={whatsappBot?.botName || 'Rehman'} />
                <span className="rehman-bot-popup__online" />
              </div>
              <div>
                <strong>{whatsappBot?.botName || brand?.name || 'Rehman'}</strong>
                <span>{whatsappBot?.statusText || 'Online · Replies personally'}</span>
              </div>
            </div>

            <button
              type="button"
              className="rehman-bot-popup__close"
              onClick={() => setBotOpen(false)}
              aria-label="Close chat popup"
            >
              <X size={17} />
            </button>
          </div>

          <div className="rehman-bot-popup__body">
            <div className="rehman-bot-popup__bubble">
              {whatsappBot?.greetingMessage ||
                "Hi! 👋 I’m Rehman. What kind of video do you need edited?"}
            </div>

            <div className="rehman-bot-popup__chips">
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="rehman-bot-chip"
                  onClick={() => handleSendToWhatsApp(null, chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <form className="rehman-bot-popup__form" onSubmit={handleSendToWhatsApp}>
            <input
              type="text"
              placeholder={whatsappBot?.placeholderText || 'Type your message...'}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              autoFocus
            />
            <button type="submit" aria-label="Open message in WhatsApp">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Exact Khyber Shinwari Stacked Circular Buttons: WhatsApp Above + Scroll-to-Top Below */}
      <div className="rehman-float-stack">
        <button
          type="button"
          className="rehman-float-wa"
          onClick={() => {
            setBotOpen((prev) => !prev);
            onTrack?.('button_click', 'Floating: Toggle Rehman WhatsApp Bot');
          }}
          aria-label="Chat with Rehman on WhatsApp"
        >
          <svg viewBox="0 0 32 32" width="26" height="26" fill="#ffffff" aria-hidden="true">
            <path d="M16.02 3.2c-7.05 0-12.78 5.72-12.78 12.77 0 2.25.59 4.45 1.71 6.39L3.1 28.8l6.61-1.73a12.75 12.75 0 0 0 6.31 1.68h.01c7.04 0 12.77-5.73 12.77-12.78 0-3.41-1.33-6.62-3.74-9.03A12.69 12.69 0 0 0 16.02 3.2zm0 23.39h-.01a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-3.92 1.03 1.05-3.82-.25-.4a10.57 10.57 0 0 1-1.63-5.72c0-5.85 4.76-10.61 10.62-10.61 2.83 0 5.5 1.1 7.5 3.11a10.54 10.54 0 0 1 3.11 7.5c0 5.86-4.77 10.62-10.68 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.53-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.14 3.09 1.3 3.3c.16.21 2.25 3.43 5.45 4.81.76.33 1.35.53 1.82.67.76.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.74.27-1.38.19-1.52-.08-.13-.29-.21-.61-.37z" />
          </svg>
        </button>

        <button
          type="button"
          className={`rehman-float-top ${showScrollTop ? 'is-visible' : ''}`}
          onClick={scrollToTop}
          aria-label="Scroll back to top"
        >
          <ChevronUp size={22} strokeWidth={2.6} />
        </button>
      </div>
    </div>
  );
}
