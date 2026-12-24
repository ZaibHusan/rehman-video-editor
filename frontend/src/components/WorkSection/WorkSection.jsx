import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import './WorkSection.css';

export default function WorkSection({
  brand,
  reels,
  selectedNiche,
  onSelectNiche,
  onOpenReelViewer,
  onTrack,
}) {
  const trackRef = useRef(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [perView, setPerView] = useState(4);

  useEffect(() => {
    const updatePerView = () => {
      if (window.innerWidth <= 767) setPerView(2);
      else if (window.innerWidth <= 1040) setPerView(3);
      else setPerView(4);
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  const nicheTabs = useMemo(() => {
    const counts = new Map();
    for (const r of reels || []) {
      counts.set(r.niche, (counts.get(r.niche) || 0) + 1);
    }
    const list = [{ name: 'All', count: (reels || []).length }];
    for (const [name, count] of counts.entries()) {
      list.push({ name, count });
    }
    return list;
  }, [reels]);

  const filteredReels = useMemo(() => {
    if (!selectedNiche || selectedNiche === 'All') return reels || [];
    return (reels || []).filter((r) => r.niche === selectedNiche);
  }, [reels, selectedNiche]);

  const totalPages = Math.max(1, Math.ceil(filteredReels.length / perView));
  const safePageIdx = Math.min(pageIdx, totalPages - 1);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const pageWidth = el.clientWidth;
    if (pageWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / pageWidth);
    setPageIdx(Math.min(totalPages - 1, Math.max(0, idx)));
  };

  const scrollToPage = (nextIdx) => {
    const clamped = Math.min(totalPages - 1, Math.max(0, nextIdx));
    setPageIdx(clamped);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    }
  };

  const startItem = filteredReels.length === 0 ? 0 : safePageIdx * perView + 1;
  const endItem = Math.min(filteredReels.length, startItem + perView - 1);
  const logoUrl = brand?.logo?.url || '/media/rehman-logo.webp';

  return (
    <section id="work" className="rehman-work">
      <div className="container">
        
<div className="rehman-work__head">
  <div>
    <span className="section-eyebrow">OUR PORTFOLIO</span>
    <h2 className="section-title">
      Our work across <span className="rehman-blue-hl">different niches.</span>
    </h2>
  </div>
  <p className="rehman-work__sub">
    Explore videos we've edited for our clients.
  </p>
</div>
        {/* Niche Filter Pills */}
        <div className="rehman-work__filters" role="tablist" aria-label="Filter portfolio by niche">
          {nicheTabs.map((tab) => {
            const active = selectedNiche === tab.name;
            return (
              <button
                key={tab.name}
                type="button"
                role="tab"
                aria-selected={active}
                className={`rehman-filter-pill ${active ? 'rehman-filter-pill--active' : ''}`}
                onClick={() => {
                  setPageIdx(0);
                  if (trackRef.current) trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                  onSelectNiche(tab.name);
                  onTrack?.('button_click', `Work Filter: ${tab.name}`, tab.name);
                }}
              >
                <span>{tab.name}</span>
                <em className="rehman-filter-pill__count">{tab.count}</em>
              </button>
            );
          })}
        </div>

        {/* Horizontal 4-Card Desktop / 2-Card Mobile Phone Carousel */}
        <div ref={trackRef} onScroll={handleScroll} className="rehman-work__carousel">
          {filteredReels.map((reel) => (
            <article
              key={reel._id}
              data-cursor="play"
              className="rehman-work-card"
              onClick={() => {
                onTrack?.('reel_play', `Portfolio: ${reel.title}`, reel.niche);
                onOpenReelViewer?.(reel, filteredReels);
              }}
            >
              <div className="rehman-work-card__phone">
                <div className="rehman-work-card__progress" />
                <div className="rehman-work-card__author">
                  <img src={logoUrl} alt="Rehman" width="22" height="22" loading="lazy" />
                  <span>{brand?.shortName || 'Rehman'}</span>
                </div>

                <video
                  src={reel.video?.url}
                  poster={reel.poster?.url || '/media/hero-poster.jpg'}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                  onMouseLeave={(e) => {
                    e.currentTarget.pause();
                    e.currentTarget.currentTime = 0;
                  }}
                  className="rehman-work-card__video"
                />

                {reel.captionHook && (
                  <div className="rehman-work-card__hook">{reel.captionHook}</div>
                )}

                <div className="rehman-work-card__center-play">
                  <Play size={20} fill="currentColor" />
                </div>
              </div>

              <div className="rehman-work-card__meta">
                <span className="rehman-work-card__tag">{reel.niche}</span>
                <span className="rehman-work-card__play-txt">Play →</span>
              </div>
              <h3 className="rehman-work-card__title">{reel.title}</h3>
            </article>
          ))}
        </div>

        {/* Bottom Carousel Tracker Bar (Arrows + Expanding Dots + 1–4 of N) */}
        <div className="rehman-work__controls">
          <div className="rehman-work__arrows">
            <button
              type="button"
              className="rehman-work__arrow"
              onClick={() => scrollToPage(safePageIdx - 1)}
              disabled={safePageIdx === 0}
              aria-label="Previous reels"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              className="rehman-work__arrow"
              onClick={() => scrollToPage(safePageIdx + 1)}
              disabled={safePageIdx >= totalPages - 1}
              aria-label="Next reels"
            >
              <ArrowRight size={18} />
            </button>
          </div>

          <div className="rehman-work__dots">
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`rehman-work__dot ${idx === safePageIdx ? 'is-active' : ''}`}
                onClick={() => scrollToPage(idx)}
                aria-label={`Go to slide group ${idx + 1}`}
              />
            ))}
          </div>

          <div className="rehman-work__counter">
            {startItem}–{endItem} of {filteredReels.length}
          </div>
        </div>
      </div>
    </section>
  );
}
