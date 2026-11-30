const Article = require('../models/article');
const BadRequestError = require('../middleware/errors/BadRequestError');
const NotFoundError = require('../middleware/errors/NotFoundError');
const ForbiddenError = require('../middleware/errors/ForbiddenError');

module.exports.getArticles = async (req, res, next) => {
  try {
    const filter = { owner: req.user._id };

    if (typeof req.query.keyword === 'string' && req.query.keyword.trim()) {
      filter.keyword = req.query.keyword.trim();
    }

    const articles = await Article.find(filter).sort({ createdAt: -1 });
    return res.send(articles);
  } catch (err) {
    return next(err);
  }
};

module.exports.createArticle = async (req, res, next) => {
  try {
    const {
      keyword, title, text, date, source, link, image,
    } = req.body;

    const article = await Article.create({
      keyword,
      title,
      text,
      date,
      source,
      link,
      image,
      owner: req.user._id,
    });

    return res.status(201).send(article);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return next(new BadRequestError('Invalid data passed'));
    }
    return next(err);
  }
};

module.exports.deleteArticle = async (req, res, next) => {
  try {
    const article = await Article.findById(req.params.articleId);
    if (!article) {
      return next(new NotFoundError('Article not found'));
    }

    if (article.owner.toString() !== req.user._id) {
      return next(new ForbiddenError('You do not have permission to delete this article'));
    }

    await article.deleteOne();
    return res.send({ message: 'Article deleted', article });
  } catch (err) {
    if (err.name === 'CastError') {
      return next(new BadRequestError('Invalid article ID'));
    }
    return next(err);
  }
};
