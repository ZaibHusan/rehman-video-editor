import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Captions,
  Clapperboard,
  Film,
  Image as ImageIcon,
  Palette,
  Play,
  Presentation,
  Scissors,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/whatsapp.js';
import { DEFAULT_SERVICES_ITEMS } from './servicesData.js';
import './ServicesSection.css';

const ICON_MAP = {
  'instagram-reels': Film,
  'tiktok-editing': Clapperboard,
  'youtube-shorts': Play,
  'dynamic-captions': Captions,
  'color-grading': Palette,
  'sound-design': Volume2,
  'cinematic-transitions': Wand2,
  'pitch-deck-videos': Presentation,
  'motion-graphics': Sparkles,
  'thumbnail-design': ImageIcon,
};

export default function ServicesSection({ services, brand, onTrack }) {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const items = useMemo(() => {
    if (Array.isArray(services?.items) && services.items.length > 0) {
      return services.items.map((item, idx) => ({
        ...DEFAULT_SERVICES_ITEMS[idx % DEFAULT_SERVICES_ITEMS.length],
        ...item,
      }));
    }
    return DEFAULT_SERVICES_ITEMS;
  }, [services]);

  // Gently reveal cards one by one when the section enters view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || inView || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [inView]);

  // Subtle one-by-one spotlight highlight wave (pauses on hover & reduced motion)
  useEffect(() => {
    if (!inView || isHovered || items.length === 0) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, 2400);

    return () => window.clearInterval(timer);
  }, [inView, isHovered, items.length]);

  return (
    <section
      id="services"
      ref={sectionRef}
      className={`rehman-services ${inView ? 'is-visible' : ''}`}
      aria-label="My Services"
    >
      <div className="container">
        <div className="rehman-services__head">
          <div>
            <span className="section-eyebrow">{services?.eyebrow || 'MY SERVICES'}</span>
            <h2 className="rehman-services__title">
              {services?.headingBefore || 'What I '}
              <span className="rehman-glow-word">
                {services?.headingHighlight || 'craft for you.'}
              </span>
            </h2>
          </div>
          <p className="rehman-services__hint">
            Tap a service to chat on WhatsApp.
          </p>
        </div>

        <div
          className="rehman-services__grid"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {items.map((item, idx) => {
            const Icon = ICON_MAP[item.id] || Scissors;
            const isHighlighted = !isHovered && idx === activeIdx;
            const waHref = buildWhatsAppUrl(
              brand?.whatsappNumber,
              `Hi ${brand?.shortName || 'Rehman'}! I'm interested in your "${item.title}" service.`
            );

            return (
              <a
                key={item.id || idx}
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="pointer"
                style={{ '--stagger': `${idx * 55}ms` }}
                className={`rehman-svc-card ${isHighlighted ? 'is-active' : ''}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => onTrack?.('whatsapp_click', `Service: ${item.title}`)}
              >
                <span className="rehman-svc-card__icon" aria-hidden="true">
                  <Icon size={17} />
                </span>
                <div className="rehman-svc-card__body">
                  <strong className="rehman-svc-card__title">{item.title}</strong>
                  <span className="rehman-svc-card__tag">
                    {item.tag}
                    <ArrowUpRight size={12} className="rehman-svc-card__arrow" aria-hidden="true" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
