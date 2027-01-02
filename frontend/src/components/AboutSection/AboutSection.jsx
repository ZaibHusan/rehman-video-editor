import { useState } from 'react';
import { ArrowDown, ChevronDown, Play } from 'lucide-react';
import { getOptimizedPosterUrl, warmHlsStream } from '../../utils/cloudinaryMedia.js';
import { splitHighlightTitle } from '../../utils/highlightTitle.js';
import { scrollToSection } from '../../utils/whatsapp.js';
import './AboutSection.css';

function getBioPreview(bio) {
  if (bio.length <= 140) return bio;

  const intro = bio.split(/(?<=[.!?])\s|\s+helping\s+/i, 1)[0];
  if (intro.length <= 140) return /[.!?]$/.test(intro) ? intro : `${intro}.`;
  return `${bio.slice(0, 120).replace(/\s+\S*$/, '')}…`;
}

export default function AboutSection({ brand, about, hasWork, onOpenIntroModal, onTrack }) {
  const [expanded, setExpanded] = useState(false);
  const bio = about?.bio?.trim() || '';
  const preview = getBioPreview(bio);
  const stats = about?.stats?.filter((stat) => stat.value && stat.label) ?? [];
  const introVideoObj = {
    url: about?.introVideoUrl,
    ...(about?.introVideoHlsUrl ? { hlsUrl: about.introVideoHlsUrl } : {}),
  };
  const portraitUrl = getOptimizedPosterUrl(
    brand?.portrait?.url || about?.introPosterUrl,
    introVideoObj.url
  );
  const cleanCtaText = about?.ctaText?.replace(/\s*↓\s*$/, '');
  const headingParts = splitHighlightTitle(about?.heading);

  return (
    <section id="about" className="rehman-about-wrap">
      <div className="container">
        <div className="rehman-about-card">
          <div className="rehman-about-card__ring" aria-hidden="true" />

          {(portraitUrl || introVideoObj.url) && (
            <button
              type="button"
              disabled={!introVideoObj.url}
              data-cursor={introVideoObj.url ? 'play' : undefined}
              className="rehman-about-portrait"
              onMouseEnter={() => warmHlsStream(introVideoObj)}
              onTouchStart={() => warmHlsStream(introVideoObj)}
              onClick={() => {
                onTrack?.('button_click', 'About: Watch My Intro');
                onOpenIntroModal?.({
                  tag: 'Intro',
                  title: about?.heading,
                  subtitle: brand?.tagline,
                  quote: bio,
                  video: introVideoObj,
                  videoUrl: introVideoObj.url,
                  posterUrl: about?.introPosterUrl || portraitUrl,
                });
              }}
            >
              {portraitUrl && (
                <img
                  src={portraitUrl}
                  alt=""
                  className="rehman-about-portrait__img"
                  loading="lazy"
                />
              )}
              {introVideoObj.url && (
                <span className="rehman-about-portrait__caption">
                  <span className="rehman-about-portrait__play">
                    <Play size={19} fill="currentColor" aria-hidden="true" />
                  </span>
                  Watch my intro
                </span>
              )}
            </button>
          )}

          <div className="rehman-about-content">
            <span className="section-eyebrow">{about?.eyebrow}</span>
            <h2 className="section-title">
              {headingParts ? (
                <>
                  {headingParts.before}
                  <span className="rehman-glow-word">{headingParts.highlight}</span>
                  {headingParts.after}
                </>
              ) : (
                about?.heading
              )}
            </h2>
            <p className="rehman-about-content__bio">
              <span id="about-bio">{expanded ? bio : preview}</span>
              {preview !== bio && (
                <>
                  {' '}
                  <button
                    type="button"
                    className="rehman-about-content__toggle"
                    aria-expanded={expanded}
                    aria-controls="about-bio"
                    onClick={() => setExpanded((open) => !open)}
                  >
                    {expanded ? 'See less' : 'See more'}
                    <ChevronDown size={15} aria-hidden="true" />
                  </button>
                </>
              )}
            </p>

            {hasWork && cleanCtaText && (
              <div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    scrollToSection('work');
                    onTrack?.('button_click', 'About: See my work');
                  }}
                >
                  <span>{cleanCtaText}</span>
                  <ArrowDown size={16} />
                </button>
              </div>
            )}

            {stats.length > 0 && (
              <div className="rehman-about-stats">
                {stats.map((stat, idx) => (
                  <div key={idx} className="rehman-about-stat">
                    <strong className="rehman-about-stat__val">{stat.value}</strong>
                    <span className="rehman-about-stat__lbl">{stat.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
