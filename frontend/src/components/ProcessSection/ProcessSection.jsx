import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import './ProcessSection.css';

export default function ProcessSection({ processSteps, onTrack }) {
  const steps = Array.isArray(processSteps)
    ? processSteps.filter((step) => step?.title?.trim())
    : [];
  const [activeIdx, setActiveIdx] = useState(0);
  const tabsRef = useRef(null);
  const tabItemRefs = useRef([]);
  const touchStartX = useRef(null);
  const [scrollEdges, setScrollEdges] = useState({ left: false, right: true });

  const current = steps[activeIdx] || steps[0];
  const progressPct = steps.length > 0 ? ((activeIdx + 1) / steps.length) * 100 : 100;

  const updateScrollEdges = () => {
    const el = tabsRef.current;
    if (!el) return;
    setScrollEdges({
      left: el.scrollLeft > 8,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8,
    });
  };

  useEffect(() => {
    updateScrollEdges();
    window.addEventListener('resize', updateScrollEdges);
    return () => window.removeEventListener('resize', updateScrollEdges);
  }, [steps.length]);

  const scrollTabIntoCenter = (idx) => {
    const container = tabsRef.current;
    const tabEl = tabItemRefs.current[idx];
    if (!container || !tabEl || container.scrollWidth <= container.clientWidth) return;
    const targetLeft = tabEl.offsetLeft - (container.clientWidth - tabEl.offsetWidth) / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  };

  const selectStep = (idx, trackLabel) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, idx));
    setActiveIdx(clamped);
    scrollTabIntoCenter(clamped);
    if (trackLabel) {
      onTrack?.('button_click', trackLabel);
    }
  };

  const handleCardTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleCardTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) < 42) return;
    if (diff > 0 && activeIdx < steps.length - 1) {
      selectStep(activeIdx + 1, `Process Swipe Next: ${steps[activeIdx + 1]?.title}`);
    } else if (diff < 0 && activeIdx > 0) {
      selectStep(activeIdx - 1, `Process Swipe Prev: ${steps[activeIdx - 1]?.title}`);
    }
  };

  if (!current) return null;

  return (
    <section id="process" className="rehman-process">
      <div className="container">
        <div className="rehman-process__head">
          <div>
            <span className="section-eyebrow">HOW WE WORK</span>
            <h2 className="section-title">
              From brief to delivery in <span className="rehman-blue-hl">{steps.length} {steps.length === 1 ? 'step' : 'steps'}.</span>
            </h2>
          </div>
          <p className="rehman-process__sub">
            You review each edit before I send the final video.
          </p>
        </div>

        <div className="rehman-process__grid">
          {/* Step Tabs — Vertical List on Desktop, Smooth Scrollable Bar on Mobile */}
          <div className="rehman-process__tabs-shell">
            <div className="rehman-process__mobile-bar">
              <span className="rehman-process__swipe-hint">
                Steps ({activeIdx + 1}/{steps.length})
              </span>
              <div className="rehman-process__step-arrows">
                <button
                  type="button"
                  className="rehman-process__arrow"
                  disabled={activeIdx === 0}
                  onClick={() =>
                    selectStep(activeIdx - 1, `Process Prev: ${steps[activeIdx - 1]?.title}`)
                  }
                  aria-label="Previous step"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="rehman-process__arrow"
                  disabled={activeIdx === steps.length - 1}
                  onClick={() =>
                    selectStep(activeIdx + 1, `Process Next: ${steps[activeIdx + 1]?.title}`)
                  }
                  aria-label="Next step"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div
              className={`rehman-process__tabs-wrap ${scrollEdges.left ? 'has-left' : ''} ${
                scrollEdges.right ? 'has-right' : ''
              }`}
            >
              <div
                ref={tabsRef}
                className="rehman-process__tabs"
                role="tablist"
                aria-label="Editing workflow steps"
                onScroll={updateScrollEdges}
              >
                {steps.map((step, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={step.number || idx}
                      ref={(node) => {
                        tabItemRefs.current[idx] = node;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`rehman-step-tab ${isActive ? 'rehman-step-tab--active' : ''}`}
                      onClick={() => selectStep(idx, `Process Step: ${step.title}`)}
                    >
                      <span className="rehman-step-tab__num">
                        {step.number || `0${idx + 1}`}
                      </span>
                      <span className="rehman-step-tab__title">{step.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column — Compact Dynamic Step Detail Card (Swipeable on Mobile) */}
          <div
            key={activeIdx}
            className="rehman-step-card"
            onTouchStart={handleCardTouchStart}
            onTouchEnd={handleCardTouchEnd}
          >
            <div className="rehman-step-card__top">
              <div className="rehman-step-card__meta">
                <span className="rehman-step-card__badge">
                  Step {activeIdx + 1} of {steps.length}
                </span>
                <h3 className="rehman-step-card__title">{current.title}</h3>
              </div>
              <span className="rehman-step-card__big-num">
                {current.number || `0${activeIdx + 1}`}
              </span>
            </div>

            <p className="rehman-step-card__desc">{current.description}</p>

            <div className="rehman-step-card__deliverables">
              {(current.deliverables || []).map((item, i) => (
                <div key={i} className="rehman-deliverable">
                  <span className="rehman-deliverable__icon">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="rehman-step-card__progress-track">
              <div
                className="rehman-step-card__progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
