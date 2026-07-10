const express = require('express');
const router = express.Router();
const {
  register,
  login,
  googleLogin,
  getProfile,
  updateProfile,
  addAddress,
  deleteAddress,
  toggleWishlist
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

router.post('/addresses', protect, addAddress);
router.delete('/addresses/:id', protect, deleteAddress);

router.post('/wishlist', protect, toggleWishlist);

module.exports = router;
