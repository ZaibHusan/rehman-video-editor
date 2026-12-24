import { Play } from 'lucide-react';
import './TestimonialsSection.css';

export default function TestimonialsSection({ testimonials, onOpenSplitModal, onTrack }) {
  const items = Array.isArray(testimonials) ? testimonials : [];

  return (
    <section id="testimonials" className="rehman-testimonials">
      <div className="container">
        <div className="rehman-testimonials__head">
          <span className="section-eyebrow">CLIENT TESTIMONIALS</span>
          <h2 className="section-title">
            Hear it from <span className="rehman-blue-hl">the clients.</span>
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
                  videoUrl: item.video?.url,
                  posterUrl: item.poster?.url || '/media/intro-poster.jpg',
                });
              }}
            >
              <div className="rehman-tcard__media">
                <video
                  src={item.video?.url}
                  poster={item.poster?.url || '/media/intro-poster.jpg'}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                  onMouseLeave={(e) => {
                    e.currentTarget.pause();
                    e.currentTarget.currentTime = 0;
                  }}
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
