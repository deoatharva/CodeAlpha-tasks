import { Router } from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import postRoutes from './postRoutes';
import commentRoutes from './commentRoutes';
import likeRoutes from './likeRoutes';
import followRoutes from './followRoutes';
import notificationRoutes from './notificationRoutes';
import chatRoutes from './chatRoutes';
import bookmarkRoutes from './bookmarkRoutes';
import storyRoutes from './storyRoutes';
import adminRoutes from './adminRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);
router.use('/likes', likeRoutes);
router.use('/follow', followRoutes);
router.use('/notifications', notificationRoutes);
router.use('/chat', chatRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/stories', storyRoutes);
router.use('/admin', adminRoutes);

export default router;
