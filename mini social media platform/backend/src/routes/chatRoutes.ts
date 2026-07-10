import { Router } from 'express';
import { getConversations, getMessages, sendMessage } from '../controllers/chatController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);

router.get('/conversations', getConversations);
router.get('/messages/:conversationId', getMessages);
router.post('/messages', sendMessage);

export default router;
