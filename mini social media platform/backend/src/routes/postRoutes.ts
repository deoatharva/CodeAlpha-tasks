import { Router } from 'express';
import {
  createPost,
  getPostDetails,
  updatePost,
  deletePost,
  getFeed,
  getExplore,
  getHashtagPosts,
  getAiCaption,
} from '../controllers/postController';
import { protect } from '../middleware/authMiddleware';
import { upload } from '../config/multer';

const router = Router();

router.use(protect);

router.post('/', upload.array('images', 5), createPost);
router.get('/feed', getFeed);
router.get('/explore', getExplore);
router.get('/hashtag/:tag', getHashtagPosts);
router.post('/ai-caption', getAiCaption);

router.get('/:id', getPostDetails);
router.put('/:id', updatePost);
router.delete('/:id', deletePost);

export default router;
