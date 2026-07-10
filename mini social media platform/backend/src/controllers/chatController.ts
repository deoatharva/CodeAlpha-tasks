import { Response } from 'express';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { AuthRequest } from '../types';

export const getConversations = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const conversations = await Conversation.find({
      participants: req.user.id,
    })
      .sort({ updatedAt: -1 })
      .populate({
        path: 'participants',
        select: 'username',
      });

    res.status(200).json({ conversations });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching conversations' });
  }
};

export const getMessages = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { conversationId } = req.params;

  try {
    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .populate({
        path: 'senderId',
        select: 'username',
      });

    res.status(200).json({ messages });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching messages' });
  }
};

export const sendMessage = async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { recipientId, text } = req.body;

  if (!recipientId || !text) {
    return res.status(400).json({ message: 'Recipient and text are required' });
  }

  try {
    // Find or create conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user.id, recipientId] },
    });

    if (!conversation) {
      conversation = new Conversation({
        participants: [req.user.id, recipientId],
      });
      await conversation.save();
    }

    const message = new Message({
      conversationId: conversation._id,
      senderId: req.user.id,
      text,
    });
    await message.save();

    // Update conversation updatedAt timestamp
    conversation.updatedAt = new Date();
    await conversation.save();

    const populatedMessage = await Message.findById(message._id).populate({
      path: 'senderId',
      select: 'username',
    });

    res.status(201).json({
      message: 'Message sent successfully',
      chatMessage: populatedMessage,
      conversationId: conversation._id,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error sending message' });
  }
};
