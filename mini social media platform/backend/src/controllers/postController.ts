import { Response } from 'express';
import { Post } from '../models/Post';
import { Follower } from '../models/Follower';
import { Hashtag } from '../models/Hashtag';
import { Profile } from '../models/Profile';
import { generateCaption } from '../services/aiService';
import { AuthRequest } from '../types';

// Helper to extract hashtags from text
const extractHashtags = (text: string): string[] => {
  const regex = /#(\w+)/g;
  const matches = text.match(regex);
  if (!matches) return [];
  return matches.map((match) => match.slice(1).toLowerCase());
};

// Helper to sync hashtag collection
const syncHashtags = async (postId: string, tags: string[]) => {
  for (const tag of tags) {
    await Hashtag.findOneAndUpdate(
      { name: tag },
      {
        $addToSet: { posts: postId },
        $inc: { count: 1 },
      },
      { upsert: true, new: true }
    );
  }
};

export const createPost = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  const { content } = req.body;
  const imageFiles = req.files as Express.Multer.File[] | undefined;

  try {
    if (!content && (!imageFiles || imageFiles.length === 0)) {
      return res.status(400).json({ message: 'Post content or an image is required' });
    }

    const images: string[] = [];
    if (imageFiles) {
      imageFiles.forEach((file) => {
        images.push(`/uploads/${file.filename}`);
      });
    }

    const tags = extractHashtags(content || '');

    const post = new Post({
      author: req.user.id,
      content,
      images,
      hashtags: tags,
    });

    await post.save();

    // Sync hashtags database in background
    if (tags.length > 0) {
      await syncHashtags(post._id.toString(), tags);
    }

    // Populate post author username and profile
    const populatedPost = await Post.findById(post._id).populate({
      path: 'author',
      select: 'username',
    });

    res.status(201).json({
      message: 'Post created successfully',
      post: populatedPost,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error creating post' });
  }
};

export const getPostDetails = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const post = await Post.findById(id).populate({
      path: 'author',
      select: 'username',
    });

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.status(200).json({ post });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching post' });
  }
};

export const updatePost = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { id } = req.params;
  const { content } = req.body;

  try {
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this post' });
    }

    post.content = content || post.content;
    const tags = extractHashtags(content || '');
    
    // Simple diff sync for hashtags can be implemented, but direct override is standard
    post.hashtags = tags;
    await post.save();

    if (tags.length > 0) {
      await syncHashtags(post._id.toString(), tags);
    }

    res.status(200).json({ message: 'Post updated successfully', post });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error updating post' });
  }
};

export const deletePost = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { id } = req.params;

  try {
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    // Decrement hashtags count
    if (post.hashtags && post.hashtags.length > 0) {
      await Hashtag.updateMany(
        { name: { $in: post.hashtags } },
        {
          $pull: { posts: post._id },
          $inc: { count: -1 },
        }
      );
    }

    await Post.findByIdAndDelete(id);

    res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error deleting post' });
  }
};

export const getFeed = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  try {
    // Find who the user follows
    const following = await Follower.find({ followerId: req.user.id }).select('followingId');
    const followingIds = following.map((f) => f.followingId);

    // Feed = own posts + followed users' posts
    const query = {
      $or: [
        { author: req.user.id },
        { author: { $in: followingIds } },
      ],
    };

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'author',
        select: 'username',
      });

    const total = await Post.countDocuments(query);

    res.status(200).json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalPosts: total,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching feed' });
  }
};

export const getExplore = async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  try {
    // Trending algorithm: Engagement = likesCount * 2 + commentsCount
    // We will use aggregation pipeline to sort posts by trending score
    const posts = await Post.aggregate([
      {
        $addFields: {
          trendingScore: {
            $add: [
              { $multiply: ['$likesCount', 2] },
              '$commentsCount',
            ],
          },
        },
      },
      { $sort: { trendingScore: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      // Lookup author user info
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'authorInfo',
        },
      },
      { $unwind: '$authorInfo' },
      {
        $project: {
          _id: 1,
          content: 1,
          images: 1,
          hashtags: 1,
          likesCount: 1,
          commentsCount: 1,
          createdAt: 1,
          updatedAt: 1,
          'author._id': '$authorInfo._id',
          'author.username': '$authorInfo.username',
        },
      },
    ]);

    res.status(200).json({
      posts,
      currentPage: page,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching explore posts' });
  }
};

export const getHashtagPosts = async (req: AuthRequest, res: Response) => {
  const { tag } = req.params;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  try {
    const query = { hashtags: tag.toLowerCase() };
    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'author',
        select: 'username',
      });

    const total = await Post.countDocuments(query);

    res.status(200).json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalPosts: total,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching posts' });
  }
};

export const getAiCaption = async (req: AuthRequest, res: Response) => {
  const { description } = req.body;
  try {
    if (!description) {
      return res.status(400).json({ message: 'Description is required' });
    }
    const caption = await generateCaption(description);
    res.status(200).json({ caption });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error generating AI caption' });
  }
};
