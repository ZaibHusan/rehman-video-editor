import { useMemo, useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { greeting, buildWhatsAppUrl } from '../../utils/whatsapp.js';
import './PlanBuilder.css';

export default function PlanBuilder({ brand, planBuilder, onTrack }) {
  const { niches, platforms: platformsList } = planBuilder;

  const [reelsPerMonth, setReelsPerMonth] = useState(12);
  const [rawSelectedNiche, setSelectedNiche] = useState(niches[0].name);
  const [selectedPlatforms, setSelectedPlatforms] = useState(() => platformsList.slice(0, 2));
  const [clientName, setClientName] = useState('');
  const [customEditedMsg, setCustomEditedMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  const selectedNiche = niches.some((n) => n.name === rawSelectedNiche)
    ? rawSelectedNiche
    : niches[0].name;

  const activePlatforms = useMemo(() => {
    const valid = selectedPlatforms.filter((p) => platformsList.includes(p));
    return valid.length > 0 ? valid : platformsList.slice(0, Math.min(2, platformsList.length));
  }, [selectedPlatforms, platformsList]);

  const togglePlatform = (p) => {
    setCustomEditedMsg(null);
    setSelectedPlatforms(() =>
      activePlatforms.includes(p)
        ? activePlatforms.length > 1
          ? activePlatforms.filter((item) => item !== p)
          : activePlatforms
        : [...activePlatforms, p]
    );
  };

  const generatedMessage = useMemo(() => {
    const trimmedName = clientName.trim();
    const intro = trimmedName ? `${greeting(brand)} I'm ${trimmedName}.` : greeting(brand);

    return [
      intro,
      'I’d like a quote for this monthly plan.',
      `• Reels per month: ${reelsPerMonth}`,
      `• Industry: ${selectedNiche}`,
      `• Platforms: ${activePlatforms.join(', ')}`,
      'When could we start?',
    ].join('\n');
  }, [brand, clientName, reelsPerMonth, selectedNiche, activePlatforms]);

  const finalMessage = customEditedMsg !== null ? customEditedMsg : generatedMessage;
  const whatsappUrl = buildWhatsAppUrl(brand?.whatsappNumber, finalMessage);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(finalMessage);
      setCopied(true);
      onTrack?.('button_click', 'Plan Builder: Copy Message', selectedNiche);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section id="plan" className="rehman-plan">
      <div className="container">
        <div className="rehman-plan__head">
          <span className="section-eyebrow">{planBuilder?.eyebrow}</span>
          <h2 className="section-title">
            {planBuilder?.headingBefore}
            {planBuilder?.headingBefore &&
            planBuilder?.headingHighlight &&
            !/\s$/.test(planBuilder.headingBefore)
              ? ' '
              : ''}
            {planBuilder?.headingHighlight && (
              <span className="rehman-glow-word">
                {planBuilder.headingHighlight}
              </span>
            )}
          </h2>
          <p className="rehman-plan__sub">{planBuilder.subtext}</p>
        </div>

        <div className="rehman-builder">
          {/* Left Panel: 3 Simple Steps */}
          <div className="rehman-builder__panel">
            <div className="rehman-builder__group">
              <div className="rehman-builder__label-row">
                <label htmlFor="reels-range">1. Reels per month</label>
                <span className="rehman-builder__count-badge">
                  {reelsPerMonth} {reelsPerMonth === 1 ? 'reel' : 'reels'} / mo
                </span>
              </div>
              <input
                id="reels-range"
                type="range"
                min="1"
                max="60"
                step="1"
                value={reelsPerMonth}
                onChange={(e) => {
                  setCustomEditedMsg(null);
                  setReelsPerMonth(Number(e.target.value));
                }}
                className="rehman-range"
              />
              <div className="rehman-range__ticks">
                <span>1</span>
                <span>15</span>
                <span>30</span>
                <span>45</span>
                <span>60</span>
              </div>
            </div>

            <div className="rehman-builder__group">
              <span className="rehman-builder__lbl">2. Select your industry</span>
              <div className="rehman-builder__pills">
                {niches.map((n) => {
                  const active = n.name === selectedNiche;
                  return (
                    <button
                      key={n.name}
                      type="button"
                      className={`rehman-choice-pill ${active ? 'is-active' : ''}`}
                      onClick={() => {
                        setCustomEditedMsg(null);
                        setSelectedNiche(n.name);
                      }}
                    >
                      {n.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rehman-builder__group">
              <span className="rehman-builder__lbl">3. Platforms</span>
              <div className="rehman-builder__pills">
                {platformsList.map((p) => {
                  const active = activePlatforms.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      className={`rehman-choice-pill ${active ? 'is-active' : ''}`}
                      onClick={() => togglePlatform(p)}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Name + Ready WhatsApp Message */}
          <div className="rehman-builder__panel rehman-builder__panel--preview">
            <div className="rehman-builder__metrics">
              <div className="rehman-metric-tile rehman-metric-tile--highlight">
                <strong>{reelsPerMonth}</strong>
                <span>{reelsPerMonth === 1 ? 'Reel / month' : 'Reels / month'}</span>
              </div>
              <div className="rehman-metric-tile">
                <strong>{activePlatforms.length}</strong>
                <span>Platforms selected</span>
              </div>
            </div>

            <div className="rehman-field">
              <label htmlFor="plan-name">Your name</label>
              <input
                id="plan-name"
                type="text"
                placeholder="Enter your name"
                value={clientName}
                onChange={(e) => {
                  setCustomEditedMsg(null);
                  setClientName(e.target.value);
                }}
              />
            </div>

            <div className="rehman-field">
              <label htmlFor="plan-msg">Edit your WhatsApp message</label>
              <textarea
                id="plan-msg"
                rows={7}
                value={finalMessage}
                onChange={(e) => setCustomEditedMsg(e.target.value)}
              />
            </div>

            <div className="rehman-builder__actions">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp rehman-builder__wa-btn"
                onClick={() =>
                  onTrack?.(
                    'plan_whatsapp',
                    `Plan WhatsApp: ${reelsPerMonth} reels (${selectedNiche})`,
                    selectedNiche
                  )
                }
              >
                <MessageCircle size={17} />
                <span>Open WhatsApp</span>
              </a>

              <button type="button" className="btn-glass rehman-builder__copy-btn" onClick={handleCopy}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <p className="rehman-builder__hint">
              Review your plan in WhatsApp before you send it.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
