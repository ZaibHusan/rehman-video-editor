import { BarChart3, ExternalLink, FileEdit, LogOut, Wallet } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAdminSocket } from '../../hooks/useAdminSocket.js';
import { useAnalyticsDashboard } from '../../hooks/useAnalyticsDashboard.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useFinanceLedger } from '../../hooks/useFinanceLedger.js';
import './DashboardLayout.css';
import './DashboardShared.css';

const NAV_LINKS = [
  { to: '/', label: 'Analytics', icon: BarChart3, end: true },
  { to: '/cms', label: 'Edit Website', icon: FileEdit, end: false },
  { to: '/finance', label: 'Billing', icon: Wallet, end: false },
];

export default function DashboardLayout() {
  const { user: admin, logout } = useAuth();
  const { silentRefresh: refreshAnalytics } = useAnalyticsDashboard();
  const { silentRefresh: refreshFinance } = useFinanceLedger();

  useAdminSocket({
    enabled: Boolean(admin),
    onAnalyticsNew: refreshAnalytics,
    onFinanceUpdated: refreshFinance,
  });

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
    </div>
  );
}
