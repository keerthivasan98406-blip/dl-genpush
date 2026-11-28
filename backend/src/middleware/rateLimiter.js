const rateLimit = require('express-rate-limit');

const executionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,             // 20 executions per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many execution requests. Please wait before running code again.',
  },
});

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please slow down.',
  },
});

module.exports = { executionLimiter, generalLimiter };
