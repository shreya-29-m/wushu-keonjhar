export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 5,
  message = 'Too many contact submissions. Please wait 15 minutes before trying again.',
} = {}) {
  const hits = new Map();

  return function rateLimitMiddleware(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= max) {
      return res.status(429).json({
        error: message,
      });
    }

    record.count += 1;
    return next();
  };
}
