import rateLimit, { ipKeyGenerator } from "express-rate-limit";

/**
 * Global rate limiter
 * Applies to all requests
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 100 requests per IP
  keyGenerator: ipKeyGenerator,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many requests. Please try again later."
    });
  }
});

/**
 * Strict limiter (for auth / sensitive routes)
 */
export const strictLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 5, // 5 attempts
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please try again later."
  }
});

/**
 * User limiter (for user / any specific routes)
 */
export const userLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 10, // 10 attempts
  keyGenerator: ipKeyGenerator,
  message: {
    success: false,
    message: "Too many requests for this action"
  }
});
