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

export function createFailedAttemptTracker({
  windowMs = 15 * 60 * 1000,
  max = 10,
  message = 'Too many login attempts. Please wait 15 minutes.',
  keyFn = (req) => req.ip || req.socket?.remoteAddress || 'unknown',
} = {}) {
  const failures = new Map();

  function getKey(req) {
    const key = keyFn(req);
    return key ? String(key) : '';
  }

  return {
    middleware(req, res, next) {
      const key = getKey(req);
      if (!key) return next();
      const now = Date.now();
      const rec = failures.get(key);
      if (rec && now <= rec.resetAt && rec.count >= max) {
        return res.status(429).json({ error: message });
      }
      if (rec && now > rec.resetAt) {
        failures.delete(key);
      }
      return next();
    },
    recordFailure(req) {
      const key = getKey(req);
      if (!key) return;
      const now = Date.now();
      const rec = failures.get(key);
      if (!rec || now > rec.resetAt) {
        failures.set(key, { count: 1, resetAt: now + windowMs });
        return;
      }
      rec.count += 1;
    },
    reset(req) {
      const key = getKey(req);
      if (key) failures.delete(key);
    },
  };
}
