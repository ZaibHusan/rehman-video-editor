import { useState } from 'react';
import { ArrowDown, ChevronDown, Play } from 'lucide-react';
import { scrollToSection } from '../../utils/whatsapp.js';
import './AboutSection.css';

function getBioPreview(bio) {
  if (bio.length <= 140) return bio;

  const intro = bio.split(/(?<=[.!?])\s|\s+helping\s+/i, 1)[0];
  if (intro.length <= 140) return /[.!?]$/.test(intro) ? intro : `${intro}.`;
  return `${bio.slice(0, 120).replace(/\s+\S*$/, '')}…`;
}

export default function AboutSection({ brand, about, onOpenIntroModal, onTrack }) {
  const [expanded, setExpanded] = useState(false);
  const bio = about?.bio?.trim() || '';
  const preview = getBioPreview(bio);
  const stats = Array.isArray(about?.stats) ? about.stats : [];
  const portraitUrl = brand?.portrait?.url || '/media/rehman-portrait.webp';
  const cleanCtaText = (about?.ctaText || 'See my work').replace(/\s*↓\s*$/, '');

  return (
    <section id="about" className="rehman-about-wrap">
      <div className="container">
        <div className="rehman-about-card">
          <div className="rehman-about-card__ring" aria-hidden="true" />

          <button
            type="button"
            data-cursor="play"
            className="rehman-about-portrait"
            onClick={() => {
              onTrack?.('button_click', 'About: Watch My Intro');
              onOpenIntroModal?.({
                tag: 'Intro',
                title: about?.heading || "Hi, I'm Rehman.",
                subtitle: brand?.tagline || 'Short-form video editor & motion artist',
                quote: bio,
                videoUrl: about?.introVideoUrl || '/media/intro-showreel.mp4',
                posterUrl: about?.introPosterUrl || '/media/intro-poster.jpg',
              });
            }}
          >
            <img
              src={portraitUrl}
              alt=""
              className="rehman-about-portrait__img"
              loading="lazy"
            />
            <span className="rehman-about-portrait__caption">
              <span className="rehman-about-portrait__play">
                <Play size={19} fill="currentColor" aria-hidden="true" />
              </span>
              Watch my intro
            </span>
          </button>

          <div className="rehman-about-content">
            <span className="section-eyebrow">{about?.eyebrow || 'ABOUT'}</span>
            <h2 className="section-title">{about?.heading || "Hi, I'm Rehman."}</h2>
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

            <div className="rehman-about-stats">
              {stats.map((stat, idx) => (
                <div key={idx} className="rehman-about-stat">
                  <strong className="rehman-about-stat__val">{stat.value}</strong>
                  <span className="rehman-about-stat__lbl">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
