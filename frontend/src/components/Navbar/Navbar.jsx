import { useEffect, useRef, useState } from 'react';
import { ChevronRight, MessageCircle, Sparkles } from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/whatsapp.js';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'testimonials', label: 'Reviews' },
  { id: 'faq', label: 'FAQ' },
];

const MOBILE_NAV_ITEMS = NAV_ITEMS.filter(({ id }) =>
  ['home', 'about', 'services', 'work', 'testimonials'].includes(id)
);

export default function Navbar({ brand, sections, onTrack }) {
  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, y / docHeight) : 0);

      // Scroll-spy across single-page sections
      let current = 'home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 180) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const onResize = () => {
      if (window.innerWidth > 1060) setMenuOpen(false);
      onScroll();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event) => {
      if (!headerRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleNavClick = (id, label) => {
    setActiveId(id);
    setMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      // Keep section headings clear of the fixed navbar on both layouts.
      const top = id === 'home' ? 0 : window.scrollY + target.getBoundingClientRect().top - 32;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    onTrack?.('button_click', `Nav: ${label}`);
  };

  const logoUrl = brand?.logo?.url;
  const displayName = brand?.shortName || brand?.name;
  const projectTarget = sections.plan ? 'plan' : sections.contact ? 'contact' : null;
  const whatsappUrl = buildWhatsAppUrl(brand?.whatsappNumber);
  return (
    <>
      <div
        className="top-scroll-progress"
        style={{ width: '100%', transform: `scaleX(${scrollProgress})` }}
      />

      <header ref={headerRef} className={`rehman-header ${scrolled ? 'rehman-header--scrolled' : ''} ${menuOpen ? 'rehman-header--open' : ''}`}>
        <div className="rehman-navbar-capsule">
          {/* Brand Logo */}
          <button
            type="button"
            className="rehman-brand"
            onClick={() => handleNavClick('home', 'Logo Home')}
            aria-label="Go to top"
          >
            {logoUrl && (
              <span className="rehman-brand__avatar-wrap">
                <img
                  src={logoUrl}
                  alt={displayName}
                  className="rehman-brand__avatar"
                  width="34"
                  height="34"
                />
                <span className="rehman-brand__dot" />
              </span>
            )}
            <span className="rehman-brand__text">{displayName}</span>
          </button>

          {/* Desktop Centered Glass Navigation with Creative Top-Light Active Beam */}
          <nav className="rehman-nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.filter(({ id }) => sections[id]).map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => handleNavClick(item.id, item.label)}
                  className={`rehman-nav-link ${isActive ? 'rehman-nav-link--active' : ''}`}
                >
                  <span className="rehman-nav-link__toplight" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right CTA + Mobile Hamburger */}
          <div className="rehman-nav-actions">
            {projectTarget && (
              <button
                type="button"
                className="rehman-nav-cta"
                onClick={() => handleNavClick(projectTarget, 'Navbar Start a Project')}
              >
                <Sparkles size={14} />
                <span>Start a project</span>
              </button>
            )}

            <button
              ref={toggleRef}
              type="button"
              className={`rehman-burger ${menuOpen ? 'rehman-burger--open' : ''}`}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-controls="mobile-navigation"
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <nav id="mobile-navigation" className="rehman-mobile-nav" aria-label="Mobile navigation" hidden={!menuOpen}>
          {MOBILE_NAV_ITEMS.filter(({ id }) => sections[id]).map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className="rehman-mobile-link"
              aria-current={activeId === id ? 'location' : undefined}
              onClick={() => handleNavClick(id, label)}
            >
              {label}
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          ))}
          {whatsappUrl && (
            <div className="rehman-mobile-actions">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setMenuOpen(false);
                  onTrack?.('button_click', 'Nav: WhatsApp');
                }}
              >
                <MessageCircle size={18} aria-hidden="true" />
                Contact us on WhatsApp
              </a>
            </div>
          )}
        </nav>
      </header>
    </>
  );
}
