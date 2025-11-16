const router = require('express').Router();
const userRoutes = require('./users');
const articleRoutes = require('./articles');
const { createUser, login } = require('../controllers/users');
const { validateSignup, validateSignin } = require('../middleware/validation');
const NotFoundError = require('../middleware/errors/NotFoundError');

router.post('/signup', validateSignup, createUser);
router.post('/signin', validateSignin, login);

router.use('/users', userRoutes);
router.use('/articles', articleRoutes);

router.use((req, res, next) => {
  next(new NotFoundError('Requested resource not found'));
});

module.exports = router;
