import { emitToAdmins } from '../config/socket.js';
import { AnalyticsEvent } from '../models/AnalyticsEvent.model.js';
import { saveSnapshot } from './seed.service.js';

export async function trackAnalyticsEventService(payload) {
  const event = await AnalyticsEvent.create(payload);
  saveSnapshot().catch(() => {});
  emitToAdmins('analytics:new', {
    id: event._id,
    eventType: event.eventType,
    label: event.label,
    niche: event.niche,
    createdAt: event.createdAt,
  });
  return { id: event._id };
}

export async function getAnalyticsSummaryService() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const fifteenMinsAgo = new Date(now.getTime() - 15 * 60 * 1000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const sevenDaysAgo = new Date(now.getTime() - 6 * 86400000);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    totalPageViews,
    todayPageViews,
    monthPageViews,
    uniqueSessionsArr,
    liveSessionsArr,
    totalWhatsappClicks,
    totalReelPlays,
    totalViralClicks,
    last7DaysRaw,
  ] = await Promise.all([
    AnalyticsEvent.countDocuments({ eventType: 'page_view' }),
    AnalyticsEvent.countDocuments({ eventType: 'page_view', createdAt: { $gte: startOfToday } }),
    AnalyticsEvent.countDocuments({ eventType: 'page_view', createdAt: { $gte: startOfMonth } }),
    AnalyticsEvent.distinct('sessionId', { sessionId: { $ne: '' } }),
    AnalyticsEvent.distinct('sessionId', {
      sessionId: { $ne: '' },
      createdAt: { $gte: fifteenMinsAgo },
    }),
    AnalyticsEvent.countDocuments({
      eventType: { $in: ['plan_whatsapp', 'bot_whatsapp', 'contact_whatsapp'] },
    }),
    AnalyticsEvent.countDocuments({ eventType: 'reel_play' }),
    AnalyticsEvent.countDocuments({ eventType: 'viral_click' }),
    AnalyticsEvent.find({ createdAt: { $gte: sevenDaysAgo } }).select('eventType createdAt').lean(),
  ]);

  const dailyMap = new Map();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, {
      date: key,
      dayLabel: d.toLocaleDateString('en-US', { weekday: 'short' }),
      views: 0,
      clicks: 0,
    });
  }

  for (const ev of last7DaysRaw) {
    const key = new Date(ev.createdAt).toISOString().slice(0, 10);
    const bucket = dailyMap.get(key);
    if (bucket) {
      if (ev.eventType === 'page_view') bucket.views += 1;
      else bucket.clicks += 1;
    }
  }

  return {
    kpis: {
      totalPageViews,
      todayPageViews,
      monthPageViews,
      uniqueVisitors: uniqueSessionsArr.length,
      liveVisitors: liveSessionsArr.length,
      totalWhatsappClicks,
      totalReelPlays,
      totalViralClicks,
    },
    dailyTrend: Array.from(dailyMap.values()),
  };
}
