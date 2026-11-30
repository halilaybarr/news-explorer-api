const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const UnauthorizedError = require('../middleware/errors/UnauthorizedError');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (v) => validator.isEmail(v),
        message: 'Invalid email format',
      },
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
    },
  },
  { timestamps: true },
);

userSchema.statics.findUserByCredentials = async function findUserByCredentials(email, password) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await this.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new UnauthorizedError('Incorrect email or password');
  }

  const matched = await bcrypt.compare(password, user.password);
  if (!matched) {
    throw new UnauthorizedError('Incorrect email or password');
  }

  return user;
};

module.exports = mongoose.model('user', userSchema);
