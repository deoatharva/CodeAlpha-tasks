import { Response } from 'express';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../types';

export const getNotifications = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'senderId',
        select: 'username',
      });

    res.status(200).json({ notifications });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching notifications' });
  }
};

export const markAllRead = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.status(200).json({ message: 'All notifications marked as read' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error updating notifications' });
  }
};
