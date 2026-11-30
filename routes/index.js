const router = require('express').Router();
const mongoose = require('mongoose');
const userRoutes = require('./users');
const articleRoutes = require('./articles');
const { createUser, login } = require('../controllers/users');
const { validateSignup, validateSignin } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimiter');
const NotFoundError = require('../middleware/errors/NotFoundError');
const { SERVICE_UNAVAILABLE } = require('../utils/constants');

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/health', (req, res) => {
  const dbState = DB_STATES[mongoose.connection.readyState] || 'unknown';
  const isHealthy = dbState === 'connected';

  res.status(isHealthy ? 200 : SERVICE_UNAVAILABLE).send({
    status: isHealthy ? 'ok' : 'degraded',
    db: dbState,
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

router.post('/signup', authLimiter, validateSignup, createUser);
router.post('/signin', authLimiter, validateSignin, login);

router.use('/users', userRoutes);
router.use('/articles', articleRoutes);

router.use((req, res, next) => {
  next(new NotFoundError('Requested resource not found'));
});

module.exports = router;
