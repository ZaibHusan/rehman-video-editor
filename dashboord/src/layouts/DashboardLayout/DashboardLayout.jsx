import { useEffect, useState } from 'react';
import { BarChart3, ExternalLink, FileEdit, LogOut, PlayCircle, Wallet, X } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAdminSocket } from '../../hooks/useAdminSocket.js';
import { useAnalyticsDashboard } from '../../hooks/useAnalyticsDashboard.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useFinanceLedger } from '../../hooks/useFinanceLedger.js';
import './DashboardLayout.css';
import './DashboardShared.css';

export const ADMIN_TRAINING_DRIVE_URL =
  'https://drive.google.com/file/d/1M0lB1i8RBuhXeSV4IV1De9idTwy4LEhM/view?usp=sharing';
const ADMIN_TRAINING_EMBED_URL =
  'https://drive.google.com/file/d/1M0lB1i8RBuhXeSV4IV1De9idTwy4LEhM/preview';

const NAV_LINKS = [
  { to: '/', label: 'Analytics', icon: BarChart3, end: true },
  { to: '/cms', label: 'Edit Website', icon: FileEdit, end: false },
  { to: '/finance', label: 'Billing', icon: Wallet, end: false },
];

export default function DashboardLayout() {
  const { user: admin, logout } = useAuth();
  const { silentRefresh: refreshAnalytics } = useAnalyticsDashboard();
  const { silentRefresh: refreshFinance } = useFinanceLedger();
  const [trainingOpen, setTrainingOpen] = useState(false);

  useAdminSocket({
    enabled: Boolean(admin),
    onAnalyticsNew: refreshAnalytics,
    onFinanceUpdated: refreshFinance,
  });

  useEffect(() => {
    if (!trainingOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setTrainingOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [trainingOpen]);

  const publicSiteUrl = import.meta.env.VITE_PUBLIC_SITE_URL || 'http://localhost:5173';

  return (
    <div className="adm-shell">
      {/* Desktop Sidebar */}
      <aside className="adm-sidebar">
        <div className="adm-sidebar__brand">
          <img src="/rehman-logo.webp" alt="Rehman" width="38" height="38" />
          <div>
            <strong>Rehman</strong>
            <span>Studio Control</span>
          </div>
        </div>

        <nav className="adm-sidebar__nav">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `adm-nav-item ${isActive ? 'adm-nav-item--active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="adm-sidebar__footer">
          <button
            type="button"
            className="adm-btn adm-sidebar__training"
            onClick={() => setTrainingOpen(true)}
          >
            <PlayCircle size={16} />
            <span>Watch Training Video</span>
          </button>

          <a
            href={publicSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn--ghost adm-sidebar__live"
          >
            <span>View Live Portfolio</span>
            <ExternalLink size={14} />
          </a>

          <button type="button" className="adm-sidebar__logout" onClick={logout}>
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="adm-main">
        <header className="adm-topbar">
          <div className="adm-topbar__mobile-brand">
            <img src="/rehman-logo.webp" alt="Rehman" width="32" height="32" />
            <strong>Rehman Admin</strong>
          </div>
          <div className="adm-topbar__welcome">
            Signed in as <strong>{admin?.name || 'Rehman'}</strong>
          </div>
          <div className="adm-topbar__actions">
            <button
              type="button"
              className="adm-btn adm-topbar__train-btn"
              onClick={() => setTrainingOpen(true)}
              title="Watch step-by-step admin panel training video"
            >
              <PlayCircle size={15} />
              <span className="adm-topbar__train-full">Training Video</span>
              <span className="adm-topbar__train-short">Training</span>
            </button>

            <a
              href={publicSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn adm-btn--ghost adm-topbar__live-btn"
            >
              <span>Live Site</span>
              <ExternalLink size={13} />
            </a>
            <button
              type="button"
              className="adm-btn adm-btn--ghost adm-topbar__out-btn"
              onClick={logout}
              title="Sign out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </header>

        <main className="adm-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile Native-App Thumb-Reach Bottom Navigation (<= 767px) */}
      <nav className="adm-bottom-nav" aria-label="Mobile dashboard navigation">
        {NAV_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `adm-bottom-nav__item ${isActive ? 'is-active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* In-Dashboard HD Training Video Modal */}
      {trainingOpen && (
        <div
          className="adm-training-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Panel Training Video"
          onClick={() => setTrainingOpen(false)}
        >
          <div
            className="adm-training-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="adm-training-modal__head">
              <div className="adm-training-modal__title">
                <span className="adm-training-modal__badge">
                  <PlayCircle size={14} /> HD Guide
                </span>
                <div>
                  <h2>Admin Panel Training Video</h2>
                  <p>Complete walkthrough of Analytics, Edit Website &amp; Client Billing</p>
                </div>
              </div>

              <div className="adm-training-modal__actions">
                <a
                  href={ADMIN_TRAINING_DRIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adm-btn adm-btn--ghost adm-training-modal__drive"
                >
                  <span>Open in Drive</span>
                  <ExternalLink size={13} />
                </a>
                <button
                  type="button"
                  className="adm-training-modal__close"
                  onClick={() => setTrainingOpen(false)}
                  aria-label="Close training video"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="adm-training-modal__player">
              <iframe
                src={ADMIN_TRAINING_EMBED_URL}
                title="Rehman Admin Panel Training Video"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
