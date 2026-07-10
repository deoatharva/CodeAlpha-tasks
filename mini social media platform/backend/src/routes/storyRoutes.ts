import { Router } from 'express';
import { createStory, getStoriesFeed } from '../controllers/storyController';
import { protect } from '../middleware/authMiddleware';
import { upload } from '../config/multer';

const router = Router();

router.use(protect);

router.post('/', upload.single('media'), createStory);
router.get('/feed', getStoriesFeed);

export default router;
