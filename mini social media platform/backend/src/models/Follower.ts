import { Schema, model } from 'mongoose';
import { IFollower } from '../types';

const followerSchema = new Schema<IFollower>(
  {
    followerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    followingId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Prevent duplicating follows
followerSchema.index({ followerId: 1, followingId: 1 }, { unique: true });

export const Follower = model<IFollower>('Follower', followerSchema);
