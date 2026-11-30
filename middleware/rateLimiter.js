const rateLimit = require('express-rate-limit');
const { IS_TEST } = require('../utils/config');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => IS_TEST,
  message: { message: 'Too many requests, please try again later' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => IS_TEST,
  message: { message: 'Too many authentication attempts, please try again later' },
});

module.exports = {
  apiLimiter,
  authLimiter,
};
