const { celebrate, Joi } = require('celebrate');
const validator = require('validator');
const { URL_VALIDATION_OPTIONS } = require('../utils/constants');

const validateURL = (value, helpers) => {
  if (validator.isURL(value, URL_VALIDATION_OPTIONS)) {
    return value;
  }
  return helpers.error('string.uri');
};

module.exports.validateSignup = celebrate({
  body: Joi.object().keys({
    email: Joi.string().trim().required().email(),
    password: Joi.string().required().min(8),
    name: Joi.string()
      .trim()
      .required()
      .min(2)
      .max(30),
  }),
});

module.exports.validateSignin = celebrate({
  body: Joi.object().keys({
    email: Joi.string().trim().required().email(),
    password: Joi.string().required(),
  }),
});

module.exports.validateArticle = celebrate({
  body: Joi.object().keys({
    keyword: Joi.string().trim().required(),
    title: Joi.string().trim().required(),
    text: Joi.string().trim().required(),
    date: Joi.string().trim().required(),
    source: Joi.string().trim().required(),
    link: Joi.string().trim().required().custom(validateURL),
    image: Joi.string().trim().required().custom(validateURL),
  }),
});

module.exports.validateArticleId = celebrate({
  params: Joi.object().keys({
    articleId: Joi.string().required().hex().length(24),
  }),
});
