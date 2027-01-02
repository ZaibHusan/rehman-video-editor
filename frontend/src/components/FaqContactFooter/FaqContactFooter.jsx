import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Globe,
  Mail,
  MessageCircle,
  PhoneCall,
  Plus,
} from 'lucide-react';
import { greeting, buildWhatsAppUrl, scrollToSection } from '../../utils/whatsapp.js';
import './FaqContactFooter.css';

export default function FaqContactFooter({ brand, faqs, hasPlan, onTrack }) {
  const faqList = faqs.filter((item) => item?.question && item?.answer);

  const [form, setForm] = useState({
    name: '',
    contact: '',
    details: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const lines = [
      `${greeting(brand)} I’d like to discuss a video project.`,
      `• Name: ${form.name || 'Visitor'}`,
      form.contact ? `• Email / Phone: ${form.contact}` : null,
      form.details ? `• What I need: ${form.details}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    onTrack?.('contact_whatsapp', 'Contact Inquiry');
    const url = buildWhatsAppUrl(brand?.whatsappNumber, lines);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const directWaUrl = buildWhatsAppUrl(
    brand?.whatsappNumber,
    `${greeting(brand)} Can we discuss editing my reels?`
  );

  const callWaUrl = buildWhatsAppUrl(
    brand?.whatsappNumber,
    `${greeting(brand)} When are you free for a 15-minute call about video editing?`
  );

  const socialPlatforms = Array.isArray(brand?.socialLinks)
    ? brand.socialLinks.filter((item) => item?.name?.trim() && item?.url?.trim())
    : [
        brand?.socials?.instagram && {
          id: 'instagram',
          name: 'Instagram',
          url: brand.socials.instagram,
        },
        brand?.socials?.tiktok && {
          id: 'tiktok',
          name: 'TikTok',
          url: brand.socials.tiktok,
        },
        brand?.socials?.whatsappChannel && {
          id: 'whatsapp-channel',
          name: 'WhatsApp Channel',
          url: brand.socials.whatsappChannel,
        },
        brand?.socials?.linktree && {
          id: 'linktree',
          name: 'Linktree',
          url: brand.socials.linktree,
        },
        brand?.socials?.drivePortfolio && {
          id: 'drive-portfolio',
          name: 'Google Drive',
          url: brand.socials.drivePortfolio,
        },
      ].filter(Boolean);

  return (
    <>
      {/* SECTION 10: FAQ ("Before you ask") */}
      {faqList.length > 0 && (
        <section id="faq" className="rehman-faq">
          <div className="container rehman-faq__inner">
            <div className="rehman-faq__head">
              <span className="section-eyebrow">QUESTIONS</span>
              <h2 className="section-title">
                Before <span className="rehman-blue-hl">you ask.</span>
              </h2>
            </div>

            <div className="rehman-faq__list">
              {faqList.map((item, idx) => (
                <details key={idx} className="rehman-faq-item" open={idx === 0}>
                  <summary className="rehman-faq-item__q">
                    <span>{item.question}</span>
                    <span className="rehman-faq-item__icon">
                      <Plus size={18} />
                    </span>
                  </summary>
                  <p className="rehman-faq-item__a">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 11: Contact ("Let's talk about your next reels.") */}
      {(directWaUrl || brand.email) && (
        <section id="contact" className="rehman-contact">
          <div className="container rehman-contact__grid">
            <div className="rehman-contact__left">
              <span className="section-eyebrow">CONTACT</span>
              <h2 className="section-title">
                Let&apos;s talk about your <span className="rehman-glow-word">next reels.</span>
              </h2>
              {directWaUrl && (
                <p className="rehman-contact__lead">
                  Tell me about your project. I’ll reply on WhatsApp, or we can arrange a 15-minute call.
                </p>
              )}

              {directWaUrl && (
                <div className="rehman-contact__direct-btns">
                  <a
                    href={directWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp"
                    onClick={() => onTrack?.('contact_whatsapp', 'Contact: WhatsApp Me Button')}
                  >
                    <MessageCircle size={18} />
                    <span>WhatsApp me</span>
                  </a>

                  <a
                    href={callWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass"
                    onClick={() => onTrack?.('contact_whatsapp', 'Contact: Book a 15-min Call')}
                  >
                    <PhoneCall size={16} />
                    <span>Book a 15-minute call</span>
                  </a>
                </div>
              )}

              {brand?.email && (
                <a href={`mailto:${brand.email}`} className="rehman-contact__email">
                  <Mail size={15} />
                  <span>{brand.email}</span>
                </a>
              )}
            </div>

            {/* Right Form Card -> Simple 3-Field Inquiry Connected to WhatsApp */}
            {directWaUrl && (
              <form className="rehman-contact__form" onSubmit={handleSubmit}>
                <div className="rehman-field">
                  <label htmlFor="c-name">Your name *</label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div className="rehman-field">
                  <label htmlFor="c-contact">Email or WhatsApp number</label>
                  <input
                    id="c-contact"
                    type="text"
                    placeholder="you@email.com or 03XX-XXXXXXX"
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  />
                </div>

                <div className="rehman-field">
                  <label htmlFor="c-details">What do you need? *</label>
                  <textarea
                    id="c-details"
                    rows={4}
                    required
                    placeholder="Tell me about the videos you want edited..."
                    value={form.details}
                    onChange={(e) => setForm({ ...form, details: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn-whatsapp rehman-contact__submit">
                  <MessageCircle size={18} />
                  <span>Continue to WhatsApp</span>
                </button>
              </form>
            )}
          </div>
        </section>
      )}

      {/* FINAL CTA & FOOTER ("Let's make your next reel stand out.") */}
      <footer className="rehman-footer">
        <div className="container">
          {callWaUrl && (
            <div className="rehman-footer__cta-band">
              <div>
                <h2 className="rehman-footer__big-title">
                  Let&apos;s make your next reel{' '}
                  <span className="rehman-blue-hl">stand out.</span>
                </h2>
                <p className="rehman-footer__tagline">
                  {[brand.name, brand.tagline].filter(Boolean).join(' · ')}
                </p>
              </div>

              <div className="rehman-footer__cta-btns">
                {hasPlan && (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      scrollToSection('plan');
                      onTrack?.('button_click', 'Footer: Start a project');
                    }}
                  >
                    <span>Start a project</span>
                    <ArrowRight size={16} />
                  </button>
                )}
                <a
                  href={callWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass"
                  onClick={() => onTrack?.('contact_whatsapp', 'Footer: Book a call')}
                >
                  <span>Book a call</span>
                </a>
              </div>
            </div>
          )}

          {socialPlatforms.length > 0 && (
            <div className="rehman-footer__socials-band">
              <span className="section-eyebrow rehman-footer__socials-label">
                FOLLOW &amp; EXPLORE
              </span>

              <div className="rehman-footer__socials" role="list">
                {socialPlatforms.map((platform, idx) => {
                  const logoUrl = platform.logo?.url;
                  const initials = platform.name.trim().slice(0, 2).toUpperCase();

                  return (
                    <a
                      key={platform.id || `${platform.name}-${idx}`}
                      role="listitem"
                      href={platform.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="pointer"
                      className="rehman-social-pill"
                      onClick={() =>
                        onTrack?.('button_click', `Footer Social: ${platform.name}`)
                      }
                    >
                      <span className="rehman-social-pill__orb" aria-hidden="true">
                        {logoUrl ? (
                          <img
                            src={logoUrl}
                            alt=""
                            loading="lazy"
                            decoding="async"
                          />
                        ) : initials ? (
                          <span className="rehman-social-pill__initials">{initials}</span>
                        ) : (
                          <Globe size={16} />
                        )}
                      </span>

                      <span className="rehman-social-pill__name">{platform.name}</span>

                      <span className="rehman-social-pill__arrow" aria-hidden="true">
                        <ArrowUpRight size={13} />
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rehman-footer__bottom">
            <div className="rehman-footer__brand-row">
              {brand.logo?.url && (
                <img
                  src={brand?.logo?.url}
                  alt={brand?.name}
                  width="34"
                  height="34"
                />
              )}
              <span>
                © {new Date().getFullYear()} {brand?.name}. All rights reserved.
              </span>
            </div>

            {brand?.location && (
              <span className="rehman-footer__location">{brand.location}</span>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
