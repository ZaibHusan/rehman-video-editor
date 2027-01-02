import { useEffect, useRef } from 'react';
import { Heart, Play, Send, Sparkles, ThumbsUp } from 'lucide-react';
import SmartPreviewVideo from '../VideoPlayer/SmartPreviewVideo.jsx';
import './HeroPhones.css';

const slots = [[], ['center'], ['left', 'right'], ['left', 'center', 'right']];

const REACTION_PARTICLES = [
  { id: 'screen-heart-main', kind: 'heart', emitter: 'center-right', Icon: Heart, filled: true, delay: '0s', duration: '4.8s' },
  { id: 'screen-like-left', kind: 'like', emitter: 'left-screen', Icon: ThumbsUp, filled: true, delay: '1.25s', duration: '5.1s' },
  { id: 'screen-share-right', kind: 'share', emitter: 'right-screen', Icon: Send, filled: false, delay: '2.5s', duration: '4.9s' },
  { id: 'screen-heart-alt', kind: 'heart', emitter: 'center-left', Icon: Heart, filled: true, delay: '3.75s', duration: '5s' },
];

export default function HeroPhones({ brand, reels = [], onOpenReelViewer }) {
  const stageRef = useRef(null);
  const featured = reels.filter((reel) => reel.featuredInHero);
  const phones = featured.slice(0, 3);
  const logoUrl = brand?.logo?.url;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onScroll = () => {
      stage.style.setProperty('--spread', Math.min(1, Math.max(0, window.scrollY / 520)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [phones.length]);

  const tilt = (event) => {
    if (window.innerWidth <= 900) return;
    const stage = event.currentTarget;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    stage.style.setProperty('--tilt-x', y * -10 + 'deg');
    stage.style.setProperty('--tilt-y', x * 14 + 'deg');
  };

  const resetTilt = (event) => {
    event.currentTarget.style.removeProperty('--tilt-x');
    event.currentTarget.style.removeProperty('--tilt-y');
  };

  if (!phones.length) return null;

  return (
    <div
      className={`rehman-phones ${phones.length === 1 ? 'rehman-phones--single' : ''}`}
      ref={stageRef}
    >
      <div className="rehman-phones__frame">
        <div
          className="rehman-phones-stage"
          onMouseMove={tilt}
          onMouseLeave={resetTilt}
        >
          {phones.map((reel, idx) => (
            <button
              type="button"
              key={reel._id || idx}
              className={`rehman-phone rehman-phone--${slots[phones.length][idx]}`}
              data-cursor="play"
              aria-label={`Watch ${reel.title}`}
              onClick={() => onOpenReelViewer(reel, reels)}
            >
              <span className="rehman-phone__screen">
                <span className="rehman-phone__bars" aria-hidden="true">
                  <span className="is-on" />
                  <span />
                  <span />
                </span>
                <span className="rehman-phone__top">
                  {logoUrl && <img src={logoUrl} alt="" width="21" height="21" />}
                  {brand?.shortName || brand?.name}
                </span>
                <SmartPreviewVideo
                  video={reel.video}
                  poster={reel.poster}
                  mode="autoplay-viewport"
                  eager={idx === Math.floor(phones.length / 2)}
                  className="rehman-phone__video"
                />
                <span className="rehman-phone__overlay">
                  <span className="rehman-phone__niche">{reel.niche}</span>
                  <span className="rehman-phone__title">{reel.title}</span>
                  <span className="rehman-phone__play-chip">
                    <Play size={11} fill="currentColor" /> Tap to watch
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="rehman-phones__reactions" aria-hidden="true">
          {REACTION_PARTICLES.map(({ id, kind, emitter, Icon: ReactionIcon, filled, delay, duration }) => (
            <span
              key={id}
              className={`rehman-phone-reaction rehman-phone-reaction--${kind} rehman-phone-reaction--${emitter}`}
              style={{
                '--rx-delay': delay,
                '--rx-dur': duration,
              }}
            >
              <ReactionIcon size={12} fill={filled ? 'currentColor' : 'none'} strokeWidth={2.2} />
            </span>
          ))}
        </div>
      </div>

      <div className="rehman-hero__3d-caption">
        <Sparkles size={13} />
        <span>Tap a phone to watch a reel</span>
      </div>
    </div>
  );
}
