import { ArrowDown } from 'lucide-react';
import GestureShowcase from './GestureShowcase.jsx';
import { scrollToSection } from '../../utils/whatsapp.js';
import HeroPhones from './HeroPhones.jsx';
import './HeroSection.css';

const LEGACY_EYEBROWS = new Set([
  'Short-Form Video Editor & Motion Artist',
  "Hi, I'm Rehman,",
  "Hi, I'm Rehman",
  "Hi, I'm H-Rehman",
  "Hi, I'm H-Rehman.",
  'Hi, I’m H-Rehman.',
  'Hi, I’m H-Rehman',
]);

const LEGACY_BEFORES = new Set([
  'Short-form video that',
  'a short-form video editor that',
]);

function renderGreetingWithHighlight(text) {
  const match = String(text || '').match(/^(.*?)((?:H-Rehman|Rehman)[.!]?)(.*)$/i);
  if (!match) return text;
  return (
    <>
      {match[1]}
      <span className="rehman-hero__name-hl">{match[2]}</span>
      {match[3]}
    </>
  );
}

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

  const rawEyebrow = hero?.eyebrow?.trim();
  const rawBefore = hero?.brandHeadlineBefore;
  const rawHighlight = hero?.brandHeadlineHighlight;
  const rawAfter = hero?.brandHeadlineAfter;

  const isLegacyEyebrow = LEGACY_EYEBROWS.has(rawEyebrow);
  const isLegacyBefore = LEGACY_BEFORES.has(rawBefore?.trim());
  const isLegacyHighlight = rawHighlight?.trim().toLowerCase() === 'stops the scroll';
  const isLegacyAfter = rawAfter?.trim().toLowerCase() === 'and fills your calendar.';

  const greetingText = isLegacyEyebrow ? 'Hi I’m H-Rehman' : rawEyebrow;
  const beforeText =
    isLegacyBefore && greetingText
      ? 'I edit videos that '
      : rawBefore;
  const highlightText = isLegacyHighlight ? 'stop the scroll' : rawHighlight;
  const afterText = isLegacyAfter ? ' and grab attention.' : rawAfter;
  const punctuation = afterText?.match(/^[,.:!?]+/)?.[0] || '';
  const afterClean = afterText?.slice(punctuation.length);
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
          <h1 className="rehman-hero__title">
            {greetingText && (
              <span className="rehman-hero__greeting">
                {renderGreetingWithHighlight(greetingText)}{' '}
              </span>
            )}
            {beforeText && (
              <span className="rehman-hero__before">{beforeText}</span>
            )}
            {highlightText && (
              <span className="rehman-hero-hl">{highlightText}{punctuation}</span>
            )}
            {afterClean && (
              <span className="rehman-hero__after">{afterClean}</span>
            )}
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
