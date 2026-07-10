import { Response } from 'express';
import { Profile } from '../models/Profile';
import { Follower } from '../models/Follower';
import { AuthRequest } from '../types';

export const getProfile = async (req: AuthRequest, res: Response) => {
  const { username } = req.params;

  try {
    const profile = await Profile.findOne({ username });
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    // Check if the requesting user is following this profile
    let isFollowing = false;
    if (req.user) {
      const followRelation = await Follower.findOne({
        followerId: req.user.id,
        followingId: profile.userId,
      });
      isFollowing = !!followRelation;
    }

    res.status(200).json({
      profile,
      isFollowing,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching profile' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  const { fullName, bio, location, website } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    if (fullName !== undefined) profile.fullName = fullName;
    if (bio !== undefined) profile.bio = bio;
    if (location !== undefined) profile.location = location;
    if (website !== undefined) profile.website = website;

    // Check uploaded files
    if (files) {
      if (files.avatar && files.avatar[0]) {
        // Store relative path so frontend can fetch it
        profile.avatar = `/uploads/${files.avatar[0].filename}`;
      }
      if (files.coverImage && files.coverImage[0]) {
        profile.coverImage = `/uploads/${files.coverImage[0].filename}`;
      }
    }

    await profile.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      profile,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error updating profile' });
  }
};
