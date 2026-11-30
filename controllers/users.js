const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const BadRequestError = require('../middleware/errors/BadRequestError');
const ConflictError = require('../middleware/errors/ConflictError');
const UnauthorizedError = require('../middleware/errors/UnauthorizedError');
const { MONGO_DUPLICATE_ERROR_CODE } = require('../utils/constants');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../utils/config');

module.exports.createUser = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hash, name });

    return res.status(201).send({
      _id: user._id,
      email: user.email,
      name: user.name,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return next(new BadRequestError('Invalid data passed'));
    }
    if (err.code === MONGO_DUPLICATE_ERROR_CODE) {
      return next(new ConflictError('User with this email already exists'));
    }
    return next(err);
  }
};

module.exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findUserByCredentials(email, password);
    const token = jwt.sign({ _id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.send({ token });
  } catch (err) {
    return next(err);
  }
};

module.exports.getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return next(new UnauthorizedError('User not found'));
    }

    return res.send({
      _id: user._id,
      email: user.email,
      name: user.name,
    });
  } catch (err) {
    return next(err);
  }
};
