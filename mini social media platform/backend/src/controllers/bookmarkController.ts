import { Response } from 'express';
import { Bookmark } from '../models/Bookmark';
import { Post } from '../models/Post';
import { AuthRequest } from '../types';

export const bookmarkPost = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { postId } = req.params;

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const existingBookmark = await Bookmark.findOne({ userId: req.user.id, postId });
    if (existingBookmark) {
      return res.status(400).json({ message: 'Post already bookmarked' });
    }

    const bookmark = new Bookmark({
      userId: req.user.id,
      postId,
    });
    await bookmark.save();

    res.status(201).json({ message: 'Post bookmarked successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error bookmarking post' });
  }
};

export const unbookmarkPost = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { postId } = req.params;

  try {
    const bookmark = await Bookmark.findOneAndDelete({ userId: req.user.id, postId });
    if (!bookmark) {
      return res.status(400).json({ message: 'Post was not bookmarked' });
    }

    res.status(200).json({ message: 'Post removed from bookmarks' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error removing bookmark' });
  }
};

export const getBookmarkedPosts = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const bookmarks = await Bookmark.find({ userId: req.user.id }).populate({
      path: 'postId',
      populate: {
        path: 'author',
        select: 'username',
      },
    });

    // Filter out deleted posts if any
    const posts = bookmarks.map((b) => b.postId).filter((p) => p !== null);

    res.status(200).json({ posts });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching bookmarks' });
  }
};
