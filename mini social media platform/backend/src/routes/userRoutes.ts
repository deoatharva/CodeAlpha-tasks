import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/profileController';
import { protect } from '../middleware/authMiddleware';
import { upload } from '../config/multer';
import { Profile } from '../models/Profile';

const router = Router();

router.get('/profile/:username', protect, getProfile);
router.put(
  '/profile',
  protect,
  upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
  ]),
  updateProfile
);

// User search route
router.get('/search', protect, async (req, res) => {
  const query = req.query.q as string;
  try {
    if (!query) {
      return res.status(200).json({ profiles: [] });
    }
    const profiles = await Profile.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { fullName: { $regex: query, $options: 'i' } },
      ],
    }).limit(10);
    res.status(200).json({ profiles });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error searching profiles' });
  }
});

export default router;
