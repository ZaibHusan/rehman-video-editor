import { Router } from 'express';
import {
  getAnalyticsSummaryController,
  trackEventController,
} from '../controllers/analytics.controller.js';
import { requireAdminAuth } from '../middlewares/auth.middleware.js';
import { analyticsRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { validateBody } from '../middlewares/validator.middleware.js';
import { trackEventSchema } from '../validators/analytics.validator.js';

const router = Router();

router.post('/track', analyticsRateLimiter, validateBody(trackEventSchema), trackEventController);
router.get('/summary', requireAdminAuth, getAnalyticsSummaryController);

export default router;
