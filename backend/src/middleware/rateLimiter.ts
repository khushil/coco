import rateLimit from 'express-rate-limit';
import { loadEnvConfig } from '../config/env';

const config = loadEnvConfig();

export const rateLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  message: {
    error: {
      code: 'RATE_LIMIT_ERROR',
      message: 'Too many requests, please try again later.',
      timestamp: new Date().toISOString(),
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    console.warn(JSON.stringify({
      level: 'warn',
      timestamp: new Date().toISOString(),
      event: 'rate_limit_exceeded',
      ip: _req.ip,
    }));

    res.status(429).json({
      error: {
        code: 'RATE_LIMIT_ERROR',
        message: 'Too many requests, please try again later.',
        timestamp: new Date().toISOString(),
      },
    });
  },
});
