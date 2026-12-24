import {
  Activity,
  Eye,
  MessageCircle,
  RefreshCw,
  Users,
} from 'lucide-react';
import AdminSkeleton from '../../components/Skeleton/AdminSkeleton.jsx';
import { useAnalyticsDashboard } from '../../hooks/useAnalyticsDashboard.js';
import './AnalyticsPage.css';

export default function AnalyticsPage() {
  const { summary, loading, refetch } = useAnalyticsDashboard();

  if (loading && !summary) {
    return <AdminSkeleton />;
  }

  const kpis = summary?.kpis || {
    uniqueVisitors: 0,
    liveVisitors: 0,
    todayPageViews: 0,
    monthPageViews: 0,
    totalPageViews: 0,
    totalWhatsappClicks: 0,
    totalReelPlays: 0,
  };
  const dailyTrend = summary?.dailyTrend || [];

  const maxDaily = Math.max(
    1,
    ...dailyTrend.map((d) => Math.max(d.views || 0, d.clicks || 0))
  );

  return (
    <div className="adm-analytics">
      <div className="adm-page-head">
        <div>
          <h1>Website Analytics</h1>
          <p>Live visits, unique visitors, and 7-day activity</p>
        </div>
        <button type="button" className="adm-btn adm-btn--ghost" onClick={refetch}>
          <RefreshCw size={15} />
          <span>Refresh</span>
        </button>
      </div>

      {/* 4 Clean KPI Cards */}
      <div className="adm-kpi-grid">
        <div className="adm-kpi adm-kpi--live">
          <div className="adm-kpi__top">
            <span className="adm-kpi__live-label">
              <i className="adm-live-dot" aria-hidden="true" />
              Live Visits
            </span>
            <Activity size={18} className="adm-kpi__icon--red" />
          </div>
          <strong>{kpis.liveVisitors || 0}</strong>
          <small>{kpis.todayPageViews || 0} views today</small>
        </div>

        <div className="adm-kpi">
          <div className="adm-kpi__top">
            <span>Unique Visitors</span>
            <Users size={18} className="adm-kpi__icon--navy" />
          </div>
          <strong>{kpis.uniqueVisitors || 0}</strong>
          <small>Total unique people</small>
        </div>

        <div className="adm-kpi">
          <div className="adm-kpi__top">
            <span>Total Website Views</span>
            <Eye size={18} className="adm-kpi__icon--navy" />
          </div>
          <strong>{kpis.totalPageViews || 0}</strong>
          <small>{kpis.monthPageViews || 0} views this month</small>
        </div>

        <div className="adm-kpi adm-kpi--navy">
          <div className="adm-kpi__top">
            <span>WhatsApp &amp; Plays</span>
            <MessageCircle size={18} />
          </div>
          <strong>{kpis.totalWhatsappClicks || 0}</strong>
          <small>{kpis.totalReelPlays || 0} reel plays</small>
        </div>
      </div>

      {/* 7-Day Views vs Clicks Chart */}
      <div className="adm-card">
        <div className="adm-section-head">
          <h2>Last 7 Days — Views &amp; Clicks</h2>
          <div className="adm-legend">
            <span>
              <i className="is-views" /> Views
            </span>
            <span>
              <i className="is-clicks" /> Clicks
            </span>
          </div>
        </div>

        <div className="adm-bars">
          {dailyTrend.map((day) => {
            const vH = Math.max(8, Math.round(((day.views || 0) / maxDaily) * 160));
            const cH = Math.max(8, Math.round(((day.clicks || 0) / maxDaily) * 160));
            return (
              <div key={day.date} className="adm-bars__col">
                <div className="adm-bars__pair">
                  <div
                    className="adm-bar adm-bar--views"
                    style={{ height: `${vH}px` }}
                    title={`${day.views} views`}
                  />
                  <div
                    className="adm-bar adm-bar--clicks"
                    style={{ height: `${cH}px` }}
                    title={`${day.clicks} clicks`}
                  />
                </div>
                <span className="adm-bars__nums">
                  {day.views}v · {day.clicks}c
                </span>
                <strong className="adm-bars__day">{day.dayLabel}</strong>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
