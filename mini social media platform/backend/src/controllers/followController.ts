import { Response } from 'express';
import { Follower } from '../models/Follower';
import { Profile } from '../models/Profile';
import { User } from '../models/User';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../types';

export const followUser = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { userId } = req.params; // User to follow

  if (req.user.id === userId) {
    return res.status(400).json({ message: 'You cannot follow yourself' });
  }

  try {
    const userToFollow = await User.findById(userId);
    if (!userToFollow) {
      return res.status(404).json({ message: 'User to follow not found' });
    }

    // Check if already following
    const existingFollow = await Follower.findOne({
      followerId: req.user.id,
      followingId: userId,
    });

    if (existingFollow) {
      return res.status(400).json({ message: 'Already following this user' });
    }

    const follow = new Follower({
      followerId: req.user.id,
      followingId: userId,
    });
    await follow.save();

    // Increment counters
    await Profile.findOneAndUpdate({ userId: req.user.id }, { $inc: { followingCount: 1 } });
    await Profile.findOneAndUpdate({ userId }, { $inc: { followersCount: 1 } });

    // Trigger Notification
    const followerUser = await User.findById(req.user.id).select('username');
    const notification = new Notification({
      userId,
      senderId: req.user.id,
      type: 'follow',
      message: `@${followerUser?.username} started following you`,
    });
    await notification.save();

    res.status(201).json({ message: 'Successfully followed user' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error following user' });
  }
};

export const unfollowUser = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { userId } = req.params; // User to unfollow

  try {
    const followRelation = await Follower.findOneAndDelete({
      followerId: req.user.id,
      followingId: userId,
    });

    if (!followRelation) {
      return res.status(400).json({ message: 'You are not following this user' });
    }

    // Decrement counters
    await Profile.findOneAndUpdate({ userId: req.user.id }, { $inc: { followingCount: -1 } });
    await Profile.findOneAndUpdate({ userId }, { $inc: { followersCount: -1 } });

    res.status(200).json({ message: 'Successfully unfollowed user' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error unfollowing user' });
  }
};

export const getSuggestedUsers = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    // Find all users the current user already follows
    const followedRelations = await Follower.find({ followerId: req.user.id }).select('followingId');
    const followedIds = followedRelations.map((rel) => rel.followingId);

    // Exclude current user and already followed users
    const excludeIds = [req.user.id, ...followedIds];

    // Fetch up to 5 suggested users
    const suggestedProfiles = await Profile.find({
      userId: { $nin: excludeIds },
    }).limit(5);

    res.status(200).json({ suggested: suggestedProfiles });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error getting suggested users' });
  }
};
