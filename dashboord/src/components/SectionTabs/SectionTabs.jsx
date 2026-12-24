import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './SectionTabs.css';

export default function SectionTabs({ label, options, value, onChange }) {
  const viewport = useRef(null);
  const row = useRef(null);
  const selected = useRef(null);
  const [position, setPosition] = useState(0);
  const [width, setWidth] = useState(0);
  const [limit, setLimit] = useState(0);

  useLayoutEffect(() => {
    const list = viewport.current;
    const measure = () => {
      setWidth(list.clientWidth);
      setLimit(list.scrollWidth - list.clientWidth);
      const item = selected.current;
      if (item) {
        const left = item.offsetLeft;
        const right = left + item.offsetWidth;
        if (left < list.scrollLeft || right > list.scrollLeft + list.clientWidth) {
          list.scrollLeft = (left + right - list.clientWidth) / 2;
        }
      }
      setPosition(list.scrollLeft);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [value]);

  const move = (direction) => viewport.current.scrollBy({
    left: direction * width * 0.75,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });

  return (
    <div className="adm-tabs" role="group" aria-label={label}>
      <div
        className="adm-tabs__viewport"
        data-left={position > 1}
        data-right={position < limit - 1}
        ref={viewport}
        onScroll={(event) => setPosition(event.currentTarget.scrollLeft)}
      >
        <div className="adm-tabs__row" ref={row}>
          {options.map(({ id, label: title }) => (
            <button
              key={id}
              ref={id === value ? selected : null}
              type="button"
              className="adm-tab"
              aria-pressed={value === id}
              onClick={() => onChange(id)}
            >
              {title}
            </button>
          ))}
        </div>
      </div>
      {/* Touch browsers hide native scrollbars even while the row overflows. */}
      {limit > 0 && (
        <div className="adm-tabs__controls">
          <button type="button" aria-label="Scroll left" disabled={position <= 1} onClick={() => move(-1)}>
            <ChevronLeft size={17} />
          </button>
          <input
            type="range"
            aria-label={`Scroll ${label}`}
            min={0}
            max={limit}
            value={Math.round(position)}
            style={{ '--thumb-width': `${100 * width / (width + limit)}%` }}
            onChange={(event) => { viewport.current.scrollLeft = event.target.valueAsNumber; }}
          />
          <button type="button" aria-label="Scroll right" disabled={position >= limit - 1} onClick={() => move(1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
