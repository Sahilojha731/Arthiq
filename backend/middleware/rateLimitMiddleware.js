const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 25;

const requestLog = new Map();

/**
 * Simple in-memory per-user rate limiter for AI chat endpoints.
 */
const aiRateLimiter = (req, res, next) => {
  const key = String(req.userId || req.ip);
  const now = Date.now();
  const entry = requestLog.get(key);

  if (!entry || now - entry.windowStart >= WINDOW_MS) {
    requestLog.set(key, { windowStart: now, count: 1 });
    return next();
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    const retryAfterSec = Math.ceil((WINDOW_MS - (now - entry.windowStart)) / 1000);
    res.set('Retry-After', String(retryAfterSec));
    return res.status(429).json({
      success: false,
      message: 'You have sent too many AI requests. Please wait a few minutes and try again.',
    });
  }

  entry.count += 1;
  return next();
};

module.exports = { aiRateLimiter };

