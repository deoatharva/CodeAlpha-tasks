import { Schema, model } from 'mongoose';
import { IHashtag } from '../types';

const hashtagSchema = new Schema<IHashtag>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    count: {
      type: Number,
      default: 1,
    },
    posts: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Post',
      },
    ],
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

export const Hashtag = model<IHashtag>('Hashtag', hashtagSchema);
