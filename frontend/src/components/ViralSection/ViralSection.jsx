import { useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ExternalLink, Flame, Play, Share2, Trophy } from 'lucide-react';
import './ViralSection.css';

// The CMS stores display labels (e.g. "920K+ Views"), not raw counts.
function viewCount(label) {
  const match = String(label).trim().match(/^((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*([KMB]?)\s*\+?\s*(?:views?)?$/i);
  if (!match) return null;
  const multiplier = { K: 1e3, M: 1e6, B: 1e9 }[match[2].toUpperCase()] ?? 1;
  return Number(match[1].replaceAll(',', '')) * multiplier;
}

export default function ViralSection({ viralVideos, onOpenReelViewer, onTrack }) {
  const trackRef = useRef(null);
  const [page, setPage] = useState(0);
  const [copiedId, setCopiedId] = useState(null);
  const { items, ranked } = useMemo(() => {
    const videos = Array.isArray(viralVideos) ? viralVideos : [];
    const results = videos.map((video) => ({ video, views: viewCount(video.viewsLabel) }));
    // Preserve editorial order without guessing ranks for unrecognized labels.
    if (results.some(({ views }) => views === null)) return { items: videos, ranked: false };
    results.sort((a, b) => b.views - a.views);
    return { items: results.map(({ video }) => video), ranked: true };
  }, [viralVideos]);
  const pageCount = Math.max(1, Math.ceil(items.length / 2));
  const currentPage = Math.min(page, pageCount - 1);
  // For an odd count, the last pair shares one card with the previous page.
  const firstIndex = (index) => Math.max(0, Math.min(index * 2, items.length - 2));
  const start = firstIndex(currentPage);

  const scrollToPage = (index) => {
    const track = trackRef.current;
    const target = track?.children[firstIndex(index)];
    if (target) track.scrollTo({ left: target.offsetLeft });
  };

  const handleScroll = (event) => {
    const track = event.currentTarget;
    if (pageCount < 2 || track.scrollWidth <= track.clientWidth) {
      setPage(0);
      return;
    }
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
    const pageWidth = track.children[2].offsetLeft;
    setPage(atEnd ? pageCount - 1 : Math.max(0, Math.round(track.scrollLeft / pageWidth)));
  };

  const handleShare = async (e, item) => {
    e.stopPropagation();
    onTrack?.('viral_click', `Share Viral: ${item.title}`, item.niche);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${item.title} (${item.viewsLabel}) — Edited by Rehman`,
          url: item.liveUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(item.liveUrl);
      setCopiedId(item._id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.open(item.liveUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section id="viral" className="rehman-viral">
      <div className="container">
        <div className="rehman-viral__head">
          <span className="rehman-viral__label">
            <Trophy size={16} aria-hidden="true" /> Viral client results
          </span>
          <h2 className="section-title">
            Client edits that got <span>the most views.</span>
          </h2>
        </div>

        <div className="rehman-viral__grid" ref={trackRef} onScroll={handleScroll}>
          {items.map((item, index) => (
            <article key={item._id} className="rehman-viral-card">
              <div
                data-cursor="play"
                className="rehman-viral-card__media"
                onClick={() => {
                  onTrack?.('reel_play', `Viral Preview: ${item.title}`, item.niche);
                  onOpenReelViewer?.(
                    {
                      _id: item._id,
                      title: item.title,
                      niche: `${item.platform} · ${item.viewsLabel}`,
                      video: item.video,
                      poster: item.poster,
                    },
                    items.map((v) => ({
                      _id: v._id,
                      title: v.title,
                      niche: `${v.platform} · ${v.viewsLabel}`,
                      video: v.video,
                      poster: v.poster,
                    }))
                  );
                }}
              >
                <video
                  src={item.video?.url}
                  poster={item.poster?.url || '/media/hero-poster.jpg'}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                  onMouseLeave={(e) => {
                    e.currentTarget.pause();
                    e.currentTarget.currentTime = 0;
                  }}
                />
                <div className="rehman-viral-card__badges">
                  <span className="rehman-viral-card__views">
                    <Flame size={13} /> {item.viewsLabel}
                  </span>
                  <span className="rehman-viral-card__platform">{item.platform}</span>
                </div>
                {ranked && (
                  <span className="rehman-viral-card__rank">#{index + 1}</span>
                )}

                <button
                  type="button"
                  className="rehman-viral-card__play"
                  aria-label={`Play ${item.title}`}
                >
                  <Play size={18} fill="currentColor" />
                </button>
              </div>

              <div className="rehman-viral-card__body">
                <span className="rehman-viral-card__client">
                  {item.clientName} · {item.niche}
                </span>
                <h3 className="rehman-viral-card__title">{item.title}</h3>
                {item.metricNote && <p className="rehman-viral-card__note">{item.metricNote}</p>}

                <div className="rehman-viral-card__actions">
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rehman-viral-card__live-btn"
                    onClick={() =>
                      onTrack?.('viral_click', `Live Link: ${item.title}`, item.niche)
                    }
                  >
                    <span>View on {item.platform}</span>
                    <ExternalLink size={13} />
                  </a>

                  <button
                    type="button"
                    className="rehman-viral-card__share-btn"
                    onClick={(e) => handleShare(e, item)}
                    title="Share post link"
                    aria-label="Share live post"
                  >
                    {copiedId === item._id ? <Check size={15} /> : <Share2 size={15} />}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {pageCount > 1 && (
          <nav className="rehman-viral__pagination" aria-label="Client results">
            <button
              type="button"
              className="rehman-viral__step"
              aria-label="Previous client results"
              disabled={currentPage === 0}
              onClick={() => scrollToPage(currentPage - 1)}
            >
              <ChevronLeft size={21} />
            </button>
            <div className="rehman-viral__position">
              <span aria-live="polite" aria-atomic="true">
                <strong>{start + 1}–{start + 2}</strong> of {items.length} edits
              </span>
              <div className="rehman-viral__segments">
                {Array.from({ length: pageCount }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Show client results page ${index + 1}`}
                    aria-current={index === currentPage ? 'page' : undefined}
                    onClick={() => scrollToPage(index)}
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              className="rehman-viral__step"
              aria-label="Next client results"
              disabled={currentPage === pageCount - 1}
              onClick={() => scrollToPage(currentPage + 1)}
            >
              <ChevronRight size={21} />
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}
