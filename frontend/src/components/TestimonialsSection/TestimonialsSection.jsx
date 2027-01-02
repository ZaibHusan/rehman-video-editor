import { Play } from 'lucide-react';
import SmartPreviewVideo from '../VideoPlayer/SmartPreviewVideo.jsx';
import './TestimonialsSection.css';

export default function TestimonialsSection({ testimonials, onOpenSplitModal, onTrack }) {
  const items = Array.isArray(testimonials) ? testimonials : [];

  return (
    <section id="testimonials" className="rehman-testimonials">
      <div className="container">
        <div className="rehman-testimonials__head">
          <h2 className="section-title rehman-testimonials__title">
            <svg
              className="rehman-testimonials__curve"
              viewBox="0 0 120 18"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="testi-curve-grad-l" x1="0" y1="9" x2="120" y2="9" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                  <stop offset="55%" stopColor="currentColor" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0.95" />
                </linearGradient>
              </defs>
              <path
                d="M2 14C34 3 82 3 118 11"
                stroke="url(#testi-curve-grad-l)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>

            <span className="rehman-testimonials__title-core">
              <span className="rehman-glow-word">Client Testimonials</span>
            </span>

            <svg
              className="rehman-testimonials__curve"
              viewBox="0 0 120 18"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="testi-curve-grad-r" x1="120" y1="9" x2="0" y2="9" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                  <stop offset="55%" stopColor="currentColor" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0.95" />
                </linearGradient>
              </defs>
              <path
                d="M118 14C86 3 38 3 2 11"
                stroke="url(#testi-curve-grad-r)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </h2>
        </div>

        <div className="rehman-testimonials__grid">
          {items.map((item) => (
            <article
              key={item._id}
              data-cursor="play"
              className="rehman-tcard"
              onClick={() => {
                onTrack?.('button_click', `Testimonial: ${item.clientName}`);
                onOpenSplitModal?.({
                  tag: item.role,
                  title: item.clientName,
                  quote: item.quote,
                  video: item.video,
                  poster: item.poster,
                  videoUrl: item.video?.url,
                  posterUrl: item.poster?.url,
                });
              }}
            >
              <div className="rehman-tcard__media">
                <SmartPreviewVideo
                  video={item.video}
                  poster={item.poster}
                  mode="hover-preview"
                />
                <div className="rehman-tcard__scrim" />

                {item.quote && (
                  <div className="rehman-tcard__caption-pill">
                    <span>&ldquo;{item.quote.slice(0, 62)}...&rdquo;</span>
                  </div>
                )}

                <button
                  type="button"
                  className="rehman-tcard__play"
                  aria-label={`Watch ${item.clientName} review`}
                >
                  <Play size={18} fill="currentColor" />
                </button>
              </div>

              <div className="rehman-tcard__info">
                <h3 className="rehman-tcard__name">{item.clientName}</h3>
                <span className="rehman-tcard__role">{item.role}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
