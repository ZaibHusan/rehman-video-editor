import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

// Frame numbers in the 24 fps portrait loop. Each cue lands on the pointing pose.
const cues = [
  { frame: 6, top: '13%', label: 'Short-Form Editing' },
  { frame: 52, top: '46%', label: 'Motion Graphics' },
  { frame: 99, top: '88%', label: 'Sound Design' },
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
      {still ? (
        <img className="gesture-presenter" src="/media/rehman-services.webp"
          alt="Rehman pointing to his video editing services" />
      ) : (
        <video ref={videoRef} className="gesture-presenter" muted loop playsInline
          src="/media/rehman-services.webm" poster="/media/rehman-services.webp"
          aria-label="Rehman pointing to his video editing services"
          onLoadedData={(event) => {
            if (!supportsAlpha(event.currentTarget)) setFailed(true);
          }}
          onError={() => setFailed(true)} />
      )}
      <ul className="gesture-services" aria-label="Editing services">
        {cues.map(({ frame, top, label }, index) => (
          <li key={frame} style={{ top }}
            className={still || index < count ? 'is-revealed' : ''}>
            {labels[index] || label}
          </li>
        ))}
      </ul>
    </div>
  );
}
