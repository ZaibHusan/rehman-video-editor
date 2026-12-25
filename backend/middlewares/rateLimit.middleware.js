function createSlidingRateLimiter({ windowMs, max, message }) {
  const buckets = new Map();

  const timer = setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of buckets.entries()) {
      const active = timestamps.filter((t) => now - t < windowMs);
      if (active.length === 0) buckets.delete(ip);
      else buckets.set(ip, active);
    }
  }, Math.max(windowMs, 30000));

  if (typeof timer.unref === 'function') timer.unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (buckets.get(ip) || []).filter((t) => now - t < windowMs);

    if (recent.length >= max) {
      return res.status(429).json({
        success: false,
        message: message || 'Too many requests. Please wait a moment and try again.',
      });
    }

    recent.push(now);
    buckets.set(ip, recent);
    return next();
  };
}

export const loginRateLimiter = createSlidingRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many login attempts. Please wait 15 minutes before retrying.',
});

export const analyticsRateLimiter = createSlidingRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  message: 'Analytics event rate limit reached.',
});

export const uploadSignRateLimiter = createSlidingRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'Too many upload initialization requests. Please wait a moment and try again.',
});
