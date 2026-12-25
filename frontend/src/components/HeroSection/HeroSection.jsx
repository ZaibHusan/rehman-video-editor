import { ArrowDown } from 'lucide-react';
import GestureShowcase from './GestureShowcase.jsx';
import { scrollToSection } from '../../utils/whatsapp.js';
import HeroPhones from './HeroPhones.jsx';
import './HeroSection.css';

export default function HeroSection({
  hero,
  hasPlan,
  brand,
  reels,
  onOpenReelViewer,
  onTrack,
}) {
  const handleHeroMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const style = event.currentTarget.style;
    style.setProperty('--hero-glow-x', Math.min(50, 100 * (event.clientX - rect.left) / rect.width) + '%');
    style.setProperty('--hero-glow-y', 100 * (event.clientY - rect.top) / rect.height + '%');
  };

  const handleHeroMouseLeave = (event) => {
    event.currentTarget.style.removeProperty('--hero-glow-x');
    event.currentTarget.style.removeProperty('--hero-glow-y');
  };

  const eyebrowText = hero?.eyebrow;
  const beforeText = hero?.brandHeadlineBefore;
  const highlightText = hero?.brandHeadlineHighlight;
  const afterText = hero?.brandHeadlineAfter;
  const punctuation = afterText?.match(/^[,.:!?]+/)?.[0] || '';
  const subheadline = hero?.brandSubheadline;
  const secondaryCta = hasPlan && hero?.secondaryCtaBrandText;
  const primaryCtaClean = reels.length > 0 && hero?.primaryCtaText?.replace(/\s*↓\s*$/, '');
  const facts = (hero?.facts?.filter((fact) => fact.value && fact.label) ?? []).slice(0, 3);

  return (
    <section
      className="rehman-hero"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
    >
      <div className="rehman-hero__cursor-glow" aria-hidden="true" />

      <div className="container rehman-hero__grid">
        <div className="rehman-hero__left">
          {eyebrowText && (
            <div className="rehman-hero__eyebrow">
              <span className="rehman-hero__eyebrow-dot" aria-hidden="true" />
              <span>{eyebrowText}</span>
            </div>
          )}

          <h1 className="rehman-hero__title">
            {beforeText}
            <span className="rehman-hero-hl">{highlightText}{punctuation}</span>
            {afterText?.slice(punctuation.length)}
          </h1>

          <p className="rehman-hero__sub">{subheadline}</p>

          {(primaryCtaClean || secondaryCta) && (
            <div className="rehman-hero__ctas">
              {primaryCtaClean && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    scrollToSection('work');
                    onTrack?.('button_click', 'Hero: See the work');
                  }}
                >
                  <span>{primaryCtaClean}</span>
                  <ArrowDown size={16} />
                </button>
              )}

              {secondaryCta && (
                <button
                  type="button"
                  className="btn-glass"
                  onClick={() => {
                    scrollToSection('plan');
                    onTrack?.('button_click', `Hero: ${secondaryCta}`);
                  }}
                >
                  <span>{secondaryCta}</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="rehman-hero__right">
          {hero?.gestureServices?.some((label) => label?.trim()) && (
            <GestureShowcase services={hero?.gestureServices} />
          )}
          <HeroPhones brand={brand} reels={reels} onOpenReelViewer={onOpenReelViewer} />
        </div>

        {facts.length > 0 && (
          <div className="rehman-hero__facts">
            {facts.map((fact, idx) => (
              <div key={idx} className="rehman-hero__fact">
                <strong className="rehman-hero__fact-val">{fact.value}</strong>
                <span className="rehman-hero__fact-lbl">{fact.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
