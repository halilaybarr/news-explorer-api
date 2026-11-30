const mongoose = require('mongoose');
const validator = require('validator');
const { URL_VALIDATION_OPTIONS } = require('../utils/constants');

const articleSchema = new mongoose.Schema(
  {
    keyword: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    source: {
      type: String,
      required: true,
      trim: true,
    },
    link: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (v) => validator.isURL(v, URL_VALIDATION_OPTIONS),
        message: 'Invalid URL format',
      },
    },
    image: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (v) => validator.isURL(v, URL_VALIDATION_OPTIONS),
        message: 'Invalid URL format',
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },
  },
  { timestamps: true },
);

articleSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('article', articleSchema);
