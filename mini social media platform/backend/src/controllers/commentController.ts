import { Response } from 'express';
import { Comment } from '../models/Comment';
import { Post } from '../models/Post';
import { User } from '../models/User';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../types';

export const createComment = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  const { postId, content, parentComment } = req.body;

  try {
    if (!content) {
      return res.status(400).json({ message: 'Comment content cannot be empty' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = new Comment({
      postId,
      userId: req.user.id,
      content,
      parentComment: parentComment || null,
    });

    await comment.save();

    // Increment commentsCount on Post
    post.commentsCount += 1;
    await post.save();

    // Trigger Notification to Post Owner
    if (post.author.toString() !== req.user.id) {
      const commenter = await User.findById(req.user.id).select('username');
      const notification = new Notification({
        userId: post.author,
        senderId: req.user.id,
        type: 'comment',
        postId: post._id,
        message: `@${commenter?.username} commented on your post: "${content.substring(0, 30)}..."`,
      });
      await notification.save();
    }

    const populatedComment = await Comment.findById(comment._id).populate({
      path: 'userId',
      select: 'username',
    });

    res.status(201).json({
      message: 'Comment added successfully',
      comment: populatedComment,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error creating comment' });
  }
};

export const updateComment = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { id } = req.params;
  const { content } = req.body;

  try {
    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this comment' });
    }

    comment.content = content || comment.content;
    await comment.save();

    res.status(200).json({ message: 'Comment updated successfully', comment });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error updating comment' });
  }
};

export const deleteComment = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { id } = req.params;

  try {
    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    // Decrement commentsCount on Post
    const post = await Post.findById(comment.postId);
    if (post) {
      post.commentsCount = Math.max(0, post.commentsCount - 1);
      await post.save();
    }

    await Comment.findByIdAndDelete(id);

    res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error deleting comment' });
  }
};

export const getPostComments = async (req: AuthRequest, res: Response) => {
  const { postId } = req.params;

  try {
    const comments = await Comment.find({ postId })
      .sort({ createdAt: 1 })
      .populate({
        path: 'userId',
        select: 'username',
      });

    res.status(200).json({ comments });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching comments' });
  }
};
