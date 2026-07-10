import { Document, Types } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

export interface IProfile extends Document {
  userId: Types.ObjectId;
  username: string;
  fullName: string;
  bio: string;
  avatar: string;
  coverImage: string;
  location: string;
  website: string;
  followersCount: number;
  followingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPost extends Document {
  author: Types.ObjectId;
  content: string;
  images: string[];
  hashtags: string[];
  likesCount: number;
  commentsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IComment extends Document {
  postId: Types.ObjectId;
  userId: Types.ObjectId;
  content: string;
  parentComment: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ILike extends Document {
  userId: Types.ObjectId;
  postId: Types.ObjectId;
  createdAt: Date;
}

export interface IFollower extends Document {
  followerId: Types.ObjectId;
  followingId: Types.ObjectId;
  createdAt: Date;
}

export interface INotification extends Document {
  userId: Types.ObjectId;
  senderId: Types.ObjectId;
  type: 'follow' | 'like' | 'comment' | 'mention' | 'message';
  postId?: Types.ObjectId | null;
  message: string;
  read: boolean;
  createdAt: Date;
}

export interface IConversation extends Document {
  participants: Types.ObjectId[];
  updatedAt: Date;
  createdAt: Date;
}

export interface IMessage extends Document {
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  text: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IBookmark extends Document {
  userId: Types.ObjectId;
  postId: Types.ObjectId;
  createdAt: Date;
}

export interface IHashtag extends Document {
  name: string;
  count: number;
  posts: Types.ObjectId[];
  updatedAt: Date;
}

export interface IStory extends Document {
  userId: Types.ObjectId;
  mediaUrl: string;
  createdAt: Date;
  expiresAt: Date;
}

import { Request } from 'express';
export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}
