const express = require('express');
const router = express.Router();
const {
  addReview,
  getAllReviewsAdmin,
  approveReview,
  deleteReview
} = require('../controllers/reviewController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, addReview);

// Admin Routes
router.get('/admin/all', protect, adminOnly, getAllReviewsAdmin);
router.put('/admin/:id/approve', protect, adminOnly, approveReview);
router.delete('/admin/:id', protect, adminOnly, deleteReview);

module.exports = router;
