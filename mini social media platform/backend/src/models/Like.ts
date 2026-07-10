import { Schema, model } from 'mongoose';
import { ILike } from '../types';

const likeSchema = new Schema<ILike>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    postId: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Prevent duplicate likes
likeSchema.index({ userId: 1, postId: 1 }, { unique: true });

export const Like = model<ILike>('Like', likeSchema);
