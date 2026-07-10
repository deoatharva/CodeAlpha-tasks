import { Router } from 'express';
import { getDashboardAnalytics } from '../controllers/adminController';
import { protect, adminOnly } from '../middleware/authMiddleware';

const router = Router();

router.get('/analytics', protect, adminOnly, getDashboardAnalytics);

export default router;
