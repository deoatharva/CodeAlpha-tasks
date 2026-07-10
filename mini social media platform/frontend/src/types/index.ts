export interface User {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  isVerified: boolean;
  createdAt: string;
}

export interface Profile {
  _id: string;
  userId: string;
  username: string;
  fullName: string;
  bio: string;
  avatar: string;
  coverImage: string;
  location: string;
  website: string;
  followersCount: number;
  followingCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  _id: string;
  author: {
    _id: string;
    username: string;
  };
  content: string;
  images: string[];
  hashtags: string[];
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  postId: string;
  userId: {
    _id: string;
    username: string;
  };
  content: string;
  parentComment: string | null;
  createdAt: string;
}

export interface Notification {
  _id: string;
  userId: string;
  senderId: {
    _id: string;
    username: string;
  };
  type: 'follow' | 'like' | 'comment' | 'mention' | 'message';
  postId?: string | null;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Conversation {
  _id: string;
  participants: {
    _id: string;
    username: string;
  }[];
  updatedAt: string;
}

export interface Message {
  _id: string;
  conversationId: string;
  senderId: {
    _id: string;
    username: string;
  };
  text: string;
  createdAt: string;
}

export interface Story {
  _id: string;
  userId: {
    _id: string;
    username: string;
  };
  mediaUrl: string;
  createdAt: string;
  expiresAt: string;
}
