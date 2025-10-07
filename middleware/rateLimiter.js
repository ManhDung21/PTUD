/**
 * Rate Limiter Middleware
 * Giới hạn số request để tránh abuse
 */

const rateLimitMap = new Map();

const rateLimit = (options = {}) => {
  const {
    windowMs = 60 * 1000, // 1 minute
    maxRequests = parseInt(process.env.MAX_REQUESTS_PER_MINUTE) || 10,
    message = 'Too many requests, please try again later'
  } = options;

  return (req, res, next) => {
    const identifier = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    // Get or create rate limit data for this IP
    if (!rateLimitMap.has(identifier)) {
      rateLimitMap.set(identifier, {
        count: 1,
        resetTime: now + windowMs
      });
      return next();
    }

    const limitData = rateLimitMap.get(identifier);

    // Reset if window has passed
    if (now > limitData.resetTime) {
      limitData.count = 1;
      limitData.resetTime = now + windowMs;
      return next();
    }

    // Increment count
    limitData.count++;

    // Check if limit exceeded
    if (limitData.count > maxRequests) {
      const retryAfter = Math.ceil((limitData.resetTime - now) / 1000);
      res.set('Retry-After', retryAfter);
      return res.status(429).json({
        success: false,
        error: message,
        retryAfter: retryAfter
      });
    }

    next();
  };
};

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of rateLimitMap.entries()) {
    if (now > value.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}, 5 * 60 * 1000); // Every 5 minutes

module.exports = rateLimit;