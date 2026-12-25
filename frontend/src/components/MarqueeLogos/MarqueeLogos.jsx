import { useRef } from 'react';
import './MarqueeLogos.css';

export default function MarqueeLogos({ marqueeItems, clientLogos }) {
  const tickerRef = useRef(null);
  const items = marqueeItems?.filter((item) => item?.trim()) ?? [];
  const logos = clientLogos?.filter((logo) => logo?.logoUrl || logo?.name) ?? [];
  if (!items.length && !logos.length) return null;

  const handleTickerMove = (e) => {
    const el = tickerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--ticker-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--ticker-y', `${e.clientY - rect.top}px`);
    el.style.setProperty('--ticker-glow', '1');
  };

  const handleTickerLeave = () => {
    if (tickerRef.current) {
      tickerRef.current.style.setProperty('--ticker-glow', '0');
    }
  };

  return (
    <div className="rehman-marquee-zone">
      {/* Deep Midnight Ticker Strip with Cursor-Following Red Spotlight (Matches Wajid Screenshot 5) */}
      {items.length > 0 && (
        <div
          ref={tickerRef}
          className="rehman-ticker"
          aria-label="Editing capabilities marquee"
          onMouseMove={handleTickerMove}
          onMouseLeave={handleTickerLeave}
        >
          <div className="rehman-ticker__spotlight" aria-hidden="true" />
          <div className="rehman-ticker__track">
            {[...items, ...items].map((text, idx) => (
              <span key={idx} className="rehman-ticker__item">
                <span>{text}</span>
                <i className="rehman-ticker__dot" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Brands Worked With Circular Logo Medallions (Bold Ring on Hover) */}
      {logos.length > 0 && (
        <section className="rehman-logos-section" aria-label="Brands I have worked with">
          <div className="container">
            <p className="rehman-logos-section__eyebrow">BRANDS I&apos;VE WORKED WITH</p>
          </div>

          <div className="rehman-logos-marquee">
            <div className="rehman-logos-marquee__track">
              {[...logos, ...logos].map((brand, idx) => {
                const hasLogo = Boolean(brand.logoUrl);
                return (
                  <div
                    key={`${brand.name}-${idx}`}
                    data-cursor="pointer"
                    title={brand.name}
                    className={`rehman-logo-badge ${hasLogo ? 'rehman-logo-badge--image' : ''}`}
                  >
                    {hasLogo ? (
                      <img src={brand.logoUrl} alt={brand.name} loading="lazy" />
                    ) : (
                      <>
                        <span className="rehman-logo-badge__initials">
                          {brand.initials || brand.name?.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="rehman-logo-badge__name">{brand.name}</span>
                        {brand.niche && (
                          <span className="rehman-logo-badge__niche">{brand.niche}</span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
