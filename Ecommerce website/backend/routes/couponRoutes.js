const express = require('express');
const router = express.Router();
const {
  validateCoupon,
  getAllCoupons,
  createCoupon,
  deleteCoupon
} = require('../controllers/couponController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/validate', protect, validateCoupon);

// Admin Routes
router.get('/admin/all', protect, adminOnly, getAllCoupons);
router.post('/admin', protect, adminOnly, createCoupon);
router.delete('/admin/:code', protect, adminOnly, deleteCoupon);

module.exports = router;
