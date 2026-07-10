import { Router } from 'express';
import { followUser, unfollowUser, getSuggestedUsers } from '../controllers/followController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);

router.post('/:userId', followUser);
router.delete('/:userId', unfollowUser);
router.get('/suggested', getSuggestedUsers);

export default router;
