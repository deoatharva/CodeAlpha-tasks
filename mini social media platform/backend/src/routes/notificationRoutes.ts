import { Router } from 'express';
import { getNotifications, markAllRead } from '../controllers/notificationController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);

router.get('/', getNotifications);
router.put('/read-all', markAllRead);

export default router;
