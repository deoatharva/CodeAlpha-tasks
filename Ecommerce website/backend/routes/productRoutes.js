const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  getSearchSuggestions,
  getAIRecommendations,
  getCategories
} = require('../controllers/productController');

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/suggestions/search', getSearchSuggestions);
router.get('/:id', getProductById);
router.get('/:id/recommendations', getAIRecommendations);

module.exports = router;
