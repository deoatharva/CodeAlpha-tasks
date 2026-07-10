const express = require('express');
const router = express.Router();
const {
  getDashboardAnalytics,
  createProduct,
  updateProduct,
  deleteProduct,
  createCategory,
  deleteCategory,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  toggleCustomerBlock
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All routes require authentication & administrator role
router.use(protect, adminOnly);

router.get('/analytics', getDashboardAnalytics);

router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

router.get('/customers', getAllCustomers);
router.put('/customers/:id/toggle-block', toggleCustomerBlock);

module.exports = router;
