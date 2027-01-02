import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

// Frame numbers in the 24 fps portrait loop. Each cue lands on the pointing pose.
const cues = [
  { frame: 6, top: '13%' },
  { frame: 52, top: '46%' },
  { frame: 99, top: '88%' },
];
// Allow the three staggered fades to finish as the presenter resets on frame 170.
const resetFrame = 155;

function supportsAlpha(video) {
  // Some browsers decode VP9 but replace the transparent area with black.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
  return ctx.getImageData(0, 0, 1, 1).data[3] < 128;
}

export default function GestureShowcase({ services }) {
  const videoRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [count, setCount] = useState(0);
  const labels = Array.isArray(services)
    ? services.filter((label) => typeof label === 'string' && label.trim())
    : [];
  const still = reducedMotion || failed;

  useEffect(() => {
    const video = videoRef.current;
    if (still || !video) return;

    let callback;
    let disposed = false;
    const sync = (time) => {
      const frame = Math.round(time * 24);
      setCount(frame >= resetFrame ? 0 : cues.filter((cue) => frame >= cue.frame).length);
    };
    const update = () => sync(video.currentTime);
    const onFrame = (_, { mediaTime }) => {
      sync(mediaTime);
      callback = video.requestVideoFrameCallback(onFrame);
    };
    if (video.requestVideoFrameCallback) {
      callback = video.requestVideoFrameCallback(onFrame);
    } else {
      video.addEventListener('timeupdate', update);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (disposed) return;
      if (!entry.isIntersecting) {
        video.pause();
        return;
      }
      video.play().catch((error) => {
        if (!disposed && error.name !== 'AbortError') setFailed(true);
      });
    });
    observer.observe(video);

    return () => {
      disposed = true;
      observer.disconnect();
      video.cancelVideoFrameCallback?.(callback);
      video.removeEventListener('timeupdate', update);
      video.pause();
    };
  }, [still]);

  return (
    <div className="gesture-showcase">
      <svg
        className="gesture-backdrop"
        viewBox="0 0 640 400"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gb-bottom-cut" x1="0" y1="0" x2="0" y2="400" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="83%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="93%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <mask id="gb-bottom-mask" maskUnits="userSpaceOnUse" x="-80" y="-80" width="800" height="500">
            <rect x="-80" y="-80" width="800" height="480" fill="url(#gb-bottom-cut)" />
          </mask>

          <radialGradient id="gb-primary-red" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ff4557" />
            <stop offset="55%" stopColor="#ff2438" />
            <stop offset="100%" stopColor="#c70d20" />
          </radialGradient>
          <pattern id="gb-halftone" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1.3" fill="#4a020b" fillOpacity="0.3" />
          </pattern>

          <linearGradient id="gb-secondary-spin" x1="-186" y1="-186" x2="186" y2="186" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a6ceff" stopOpacity="1" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#ff3d4f" stopOpacity="0.96" />
          </linearGradient>
        </defs>

        <g mask="url(#gb-bottom-mask)">
          {/* Secondary Outer Circle (Enlarged & Smoothly Circling) */}
          <g transform="translate(472 236)">
            <circle
              cx="0"
              cy="0"
              r="186"
              fill="#4a74a7"
              fillOpacity="0.09"
              stroke="#8bb9f2"
              strokeOpacity="0.2"
              strokeWidth="1.6"
            />
            <g className="gesture-backdrop__secondary-spin">
              <circle
                cx="0"
                cy="0"
                r="186"
                stroke="url(#gb-secondary-spin)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeDasharray="225 46 125 46"
              />
            </g>
          </g>

          {/* Primary Inner Circle (Enlarged) */}
          <circle cx="472" cy="236" r="158" fill="url(#gb-primary-red)" />
          <circle cx="472" cy="236" r="158" fill="url(#gb-halftone)" />
          <circle
            cx="472"
            cy="236"
            r="158"
            stroke="#ffffff"
            strokeOpacity="0.26"
            strokeWidth="1.6"
          />
        </g>
      </svg>
      {still ? (
        <img className="gesture-presenter" src="/media/rehman-services.webp"
          alt="Video editing services" />
      ) : (
        <video ref={videoRef} className="gesture-presenter" muted loop playsInline
          src="/media/rehman-services.webm" poster="/media/rehman-services.webp"
          aria-label="Video editing services"
          onLoadedData={(event) => {
            if (!supportsAlpha(event.currentTarget)) setFailed(true);
          }}
          onError={() => setFailed(true)} />
      )}
      <ul className="gesture-services" aria-label="Editing services">
        {cues.slice(0, labels.length).map(({ frame, top }, index) => (
          <li key={frame} style={{ top }}
            className={still || index < count ? 'is-revealed' : ''}>
            {labels[index]}
          </li>
        ))}
      </ul>
    </div>
  );
}
