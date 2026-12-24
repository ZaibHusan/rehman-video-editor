import { ArrowRight } from 'lucide-react';
import { scrollToSection } from '../../utils/whatsapp.js';
import './AgenciesBanner.css';

export default function AgenciesBanner({ agencies, onTrack }) {
  const perks = Array.isArray(agencies?.perks) ? agencies.perks : [];
  const cleanCta = (agencies?.ctaText || 'Build an agency plan').replace(/\s*→\s*$/, '');

  return (
    <section id="agencies" className="rehman-agencies-wrap">
      <div className="container">
        <div className="rehman-agencies-banner">
          {/* Left Pitch */}
          <div className="rehman-agencies-banner__left">
            <span className="rehman-agencies-banner__eyebrow">
              {agencies?.eyebrow || 'WHITE-LABEL FOR AGENCIES'}
            </span>
            <h2 className="rehman-agencies-banner__title">
              {agencies?.heading || 'Offer more videos without hiring editors.'}
            </h2>
            <p className="rehman-agencies-banner__desc">{agencies?.description}</p>
            <div>
              <button
                type="button"
                className="rehman-agencies-banner__cta"
                onClick={() => {
                  scrollToSection('plan');
                  onTrack?.('button_click', 'Agencies: Plan white-label volume');
                }}
              >
                <span>{cleanCta}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* Right 4 Numbered Deep Midnight Navy Cards */}
          <div className="rehman-agencies-banner__perks">
            {perks.map((perk, idx) => (
              <div key={idx} className="rehman-agency-perk">
                <span className="rehman-agency-perk__num">{perk.number || `0${idx + 1}`}</span>
                <p className="rehman-agency-perk__txt">{perk.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
