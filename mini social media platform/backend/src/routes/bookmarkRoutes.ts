import { Router } from 'express';
import { bookmarkPost, unbookmarkPost, getBookmarkedPosts } from '../controllers/bookmarkController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);

router.get('/', getBookmarkedPosts);
router.post('/:postId', bookmarkPost);
router.delete('/:postId', unbookmarkPost);

export default router;
