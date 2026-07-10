import { Router } from 'express';
import { likePost, unlikePost, getPostLikes } from '../controllers/likeController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);

router.post('/:postId', likePost);
router.delete('/:postId', unlikePost);
router.get('/post/:postId', getPostLikes);

export default router;
