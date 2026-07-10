import { Router } from 'express';
import {
  createComment,
  updateComment,
  deleteComment,
  getPostComments,
} from '../controllers/commentController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);

router.post('/', createComment);
router.put('/:id', updateComment);
router.delete('/:id', deleteComment);
router.get('/post/:postId', getPostComments);

export default router;
