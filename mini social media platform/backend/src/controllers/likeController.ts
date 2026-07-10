import { Response } from 'express';
import { Like } from '../models/Like';
import { Post } from '../models/Post';
import { User } from '../models/User';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../types';

export const likePost = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { postId } = req.params;

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if already liked
    const existingLike = await Like.findOne({ userId: req.user.id, postId });
    if (existingLike) {
      return res.status(400).json({ message: 'Post already liked' });
    }

    const like = new Like({
      userId: req.user.id,
      postId,
    });
    await like.save();

    // Increment likes
    post.likesCount += 1;
    await post.save();

    // Trigger notification to author
    if (post.author.toString() !== req.user.id) {
      const liker = await User.findById(req.user.id).select('username');
      const notification = new Notification({
        userId: post.author,
        senderId: req.user.id,
        type: 'like',
        postId: post._id,
        message: `@${liker?.username} liked your post`,
      });
      await notification.save();
    }

    res.status(201).json({ message: 'Post liked successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error liking post' });
  }
};

export const unlikePost = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { postId } = req.params;

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const like = await Like.findOneAndDelete({ userId: req.user.id, postId });
    if (!like) {
      return res.status(400).json({ message: 'Post was not liked' });
    }

    // Decrement likes
    post.likesCount = Math.max(0, post.likesCount - 1);
    await post.save();

    res.status(200).json({ message: 'Post unliked successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error unliking post' });
  }
};

export const getPostLikes = async (req: AuthRequest, res: Response) => {
  const { postId } = req.params;
  try {
    const likes = await Like.find({ postId }).populate({
      path: 'userId',
      select: 'username',
    });
    res.status(200).json({ likes });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching likes' });
  }
};
