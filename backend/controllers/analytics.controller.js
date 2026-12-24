import {
  getAnalyticsSummaryService,
  trackAnalyticsEventService,
} from '../services/analytics.service.js';

export async function trackEventController(req, res) {
  const data = await trackAnalyticsEventService(req.body);
  return res.status(201).json({
    success: true,
    message: 'Event recorded.',
    data,
  });
}

export async function getAnalyticsSummaryController(_req, res) {
  const data = await getAnalyticsSummaryService();
  return res.status(200).json({
    success: true,
    message: 'Analytics summary loaded.',
    data,
  });
}
