import './PageRouteSkeleton.css';

const NAV_WIDTHS = ['54px', '56px', '68px', '50px', '66px', '44px'];
const TICKER_WIDTHS = ['176px', '192px', '134px', '146px', '158px', '168px', '184px'];
const LOGO_ITEMS = [0, 1, 2, 3, 4, 5, 6];
const SERVICE_ITEMS = Array.from({ length: 10 }, (_, idx) => idx);

export default function PageRouteSkeleton() {
  return (
    <div className="sk-page" role="status" aria-busy="true" aria-label="Loading portfolio">
      {/* 1. Fixed Floating Glass Navbar Capsule (1:1 match with Navbar.jsx) */}
      <header className="sk-header" aria-hidden="true">
        <div className="sk-navbar">
          <div className="sk-brand">
            <span className="sk-brand__avatar sk-shimmer">
              <i className="sk-brand__dot" />
            </span>
            <span className="sk-brand__name sk-shimmer" />
          </div>

          <div className="sk-nav-links">
            {NAV_WIDTHS.map((w, idx) => (
              <span
                key={idx}
                style={{ width: w }}
                className={`sk-nav-pill sk-shimmer ${idx === 0 ? 'sk-nav-pill--active' : ''}`}
              />
            ))}
          </div>

          <div className="sk-nav-actions">
            <span className="sk-nav-cta sk-shimmer sk-shimmer--red" />
            <span className="sk-burger sk-shimmer" />
          </div>
        </div>
      </header>

      {/* 2. Hero Section (1:1 match with HeroSection + GestureShowcase + 3 Fanned Phones + 3 Facts) */}
      <section className="sk-hero" aria-hidden="true">
        <div className="sk-hero__glow" />

        <div className="container sk-hero__grid">
          <div className="sk-hero__left">
            <div className="sk-eyebrow-pill sk-shimmer">
              <i className="sk-red-dot" />
              <span className="sk-eyebrow-pill__bar" />
            </div>

            <div className="sk-hero__title">
              <span className="sk-title-line sk-shimmer" style={{ width: '78%' }} />
              <span className="sk-title-hl sk-shimmer sk-shimmer--red" />
              <span className="sk-title-line sk-shimmer" style={{ width: '84%' }} />
            </div>

            <div className="sk-hero__sub">
              <span className="sk-text-line sk-shimmer" style={{ width: '94%' }} />
              <span className="sk-text-line sk-shimmer" style={{ width: '74%' }} />
            </div>

            <div className="sk-hero__ctas">
              <span className="sk-btn-primary sk-shimmer sk-shimmer--red" />
              <span className="sk-btn-glass sk-shimmer" />
            </div>
          </div>

          <div className="sk-hero__right">
            {/* Gesture Presenter & 3 Floating Service Pills */}
            <div className="sk-gesture">
              <div className="sk-gesture__tags">
                <span className="sk-gesture__tag sk-shimmer" style={{ width: '148px' }} />
                <span className="sk-gesture__tag sk-shimmer" style={{ width: '166px' }} />
                <span className="sk-gesture__tag sk-shimmer" style={{ width: '156px' }} />
              </div>
              <div className="sk-gesture__figure sk-shimmer" />
            </div>

            {/* 3D Fanned 3-Phone Showcase */}
            <div className="sk-phones-wrap">
              <div className="sk-phones-stage">
                {['left', 'center', 'right'].map((slot) => (
                  <div key={slot} className={`sk-phone sk-phone--${slot}`}>
                    <div className="sk-phone__screen sk-shimmer">
                      <div className="sk-phone__bars">
                        <span className="is-on" />
                        <span />
                        <span />
                      </div>
                      <div className="sk-phone__author">
                        <i />
                        <span />
                      </div>
                      <div className="sk-phone__bottom">
                        <span className="sk-phone__badge" />
                        <span className="sk-phone__line" style={{ width: '82%' }} />
                        <span className="sk-phone__line" style={{ width: '56%' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <span className="sk-phones-caption sk-shimmer" />
            </div>
          </div>

          {/* 3 Hero Highlight Facts Strip */}
          <div className="sk-hero__facts">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="sk-fact">
                <span
                  className="sk-fact__val sk-shimmer"
                  style={{ width: idx === 0 ? '54px' : idx === 1 ? '76px' : '88px' }}
                />
                <span className="sk-fact__lbl sk-shimmer" style={{ width: '88%' }} />
                <span className="sk-fact__lbl sk-shimmer" style={{ width: '64%' }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Marquee Capabilities Strip & Brand Logo Medallions */}
      <div className="sk-marquee-zone" aria-hidden="true">
        <div className="sk-ticker">
          {TICKER_WIDTHS.map((w, idx) => (
            <div key={idx} className="sk-ticker__item">
              <span className="sk-ticker__bar sk-shimmer" style={{ width: w }} />
              <i className="sk-red-dot" />
            </div>
          ))}
        </div>

        <div className="sk-logos-section">
          <span className="sk-logos-eyebrow sk-shimmer" />
          <div className="sk-logos-row">
            {LOGO_ITEMS.map((item) => (
              <span key={item} className="sk-logo-circle sk-shimmer" />
            ))}
          </div>
        </div>
      </div>

      {/* 4. About Card & Services Grid Below the Fold */}
      <section className="sk-about-wrap" aria-hidden="true">
        <div className="container">
          <div className="sk-about-card">
            <div className="sk-about-portrait sk-shimmer">
              <div className="sk-about-portrait__caption">
                <span className="sk-about-portrait__play" />
                <span className="sk-about-portrait__txt" />
              </div>
            </div>

            <div className="sk-about-content">
              <span className="sk-sec-eyebrow sk-shimmer" />
              <span className="sk-sec-title sk-shimmer" style={{ width: '56%' }} />
              <div className="sk-about-bio">
                <span className="sk-text-line sk-shimmer" style={{ width: '96%' }} />
                <span className="sk-text-line sk-shimmer" style={{ width: '90%' }} />
                <span className="sk-text-line sk-shimmer" style={{ width: '68%' }} />
              </div>
              <span className="sk-btn-primary sk-shimmer sk-shimmer--red" style={{ width: '154px' }} />

              <div className="sk-about-stats">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="sk-stat-card sk-shimmer">
                    <span className="sk-stat-card__val" />
                    <span className="sk-stat-card__lbl" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sk-services-wrap" aria-hidden="true">
        <div className="container">
          <div className="sk-services-head">
            <div>
              <span className="sk-sec-eyebrow sk-shimmer" />
              <span className="sk-sec-title sk-shimmer" style={{ width: '310px', maxWidth: '78vw' }} />
            </div>
            <span className="sk-text-line sk-shimmer" style={{ width: '210px' }} />
          </div>

          <div className="sk-services-grid">
            {SERVICE_ITEMS.map((idx) => (
              <div key={idx} className="sk-svc-card">
                <span className="sk-svc-card__icon sk-shimmer" />
                <div className="sk-svc-card__body">
                  <span className="sk-svc-card__title sk-shimmer" />
                  <span className="sk-svc-card__tag sk-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
