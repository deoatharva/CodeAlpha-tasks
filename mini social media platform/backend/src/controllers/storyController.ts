import { Response } from 'express';
import { Story } from '../models/Story';
import { Follower } from '../models/Follower';
import { AuthRequest } from '../types';

export const createStory = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const file = req.file;

  try {
    if (!file) {
      return res.status(400).json({ message: 'Media file is required' });
    }

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Expires in 24 hours

    const story = new Story({
      userId: req.user.id,
      mediaUrl: `/uploads/${file.filename}`,
      expiresAt,
    });

    await story.save();

    res.status(201).json({
      message: 'Story created successfully',
      story,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error creating story' });
  }
};

export const getStoriesFeed = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    // Find followed users
    const following = await Follower.find({ followerId: req.user.id }).select('followingId');
    const followingIds = following.map((f) => f.followingId);

    // Include self
    const authorIds = [req.user.id, ...followingIds];

    // Find active stories (expiresAt > now)
    const stories = await Story.find({
      userId: { $in: authorIds },
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .populate({
        path: 'userId',
        select: 'username',
      });

    res.status(200).json({ stories });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching stories feed' });
  }
};
