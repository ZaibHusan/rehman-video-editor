import { Router } from 'express';
import { sendOtp, verifyOtp, logout, status } from '../controllers/auth.controller.js';
import { requireAdminAuth } from '../middlewares/auth.middleware.js';
import { loginRateLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();
router.post('/send-otp', loginRateLimiter, sendOtp);
router.post('/verify-otp', loginRateLimiter, verifyOtp);
router.post('/logout', logout);
router.get('/status', requireAdminAuth, status);

export default router;
