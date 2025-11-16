const router = require('express').Router();
const {
  getArticles,
  createArticle,
  deleteArticle,
} = require('../controllers/articles');
const {
  validateArticle,
  validateArticleId,
} = require('../middleware/validation');
const auth = require('../middleware/auth');

router.get('/', auth, getArticles);
router.post('/', auth, validateArticle, createArticle);
router.delete('/:articleId', auth, validateArticleId, deleteArticle);

module.exports = router;
