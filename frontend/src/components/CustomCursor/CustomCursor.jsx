import { useEffect, useRef, useState } from 'react';
import './CustomCursor.css';

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const [mode, setMode] = useState('default'); // 'default' | 'link' | 'play'
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updateEnabled = () => setEnabled(media.matches);
    updateEnabled();

    if (media.addEventListener) {
      media.addEventListener('change', updateEnabled);
    }
    return () => {
      if (media.removeEventListener) {
        media.removeEventListener('change', updateEnabled);
      }
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;
    let hasMoved = false;

    const onPointerMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasMoved) {
        currentX = targetX;
        currentY = targetY;
        hasMoved = true;
        setVisible(true);
      }

      const target = e.target;
      if (!(target instanceof Element)) return;

      const playEl = target.closest('[data-cursor="play"]');
      if (playEl) {
        setMode((prev) => (prev === 'play' ? prev : 'play'));
        return;
      }

      const interactiveEl = target.closest(
        'a, button, summary, input, select, textarea, [role="button"], [data-cursor="pointer"]'
      );
      if (interactiveEl) {
        setMode((prev) => (prev === 'link' ? prev : 'link'));
      } else {
        setMode((prev) => (prev === 'default' ? prev : 'default'));
      }
    };

    const onPointerLeave = () => setVisible(false);
    const onPointerEnter = () => {
      if (hasMoved) setVisible(true);
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('mouseenter', onPointerEnter);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('mouseenter', onPointerEnter);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={[
        'rehman-cursor',
        visible ? 'rehman-cursor--visible' : '',
        mode === 'play' ? 'rehman-cursor--play' : '',
        mode === 'link' ? 'rehman-cursor--link' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="rehman-cursor__label">Play</span>
    </div>
  );
}
