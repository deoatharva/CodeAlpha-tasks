import { Server, Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';

// Keep track of active users mapping: userId -> socketId
export const onlineUsers = new Map<string, string>();

export const socketHandler = (io: Server) => {
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;

    if (!token) {
      return next(new Error('Authentication error: Token missing'));
    }

    try {
      const decoded = verifyAccessToken(token);
      (socket as any).userId = decoded.userId;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Token invalid'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId;
    onlineUsers.set(userId, socket.id);

    // Broadcast user online status
    io.emit('user-online', { userId });

    // Send the list of current online user IDs to the newly connected user
    socket.emit('online-users-list', Array.from(onlineUsers.keys()));

    console.log(`Socket Connected: User ${userId} (Socket ID: ${socket.id})`);

    // Handle incoming chat messages
    socket.on('message-send', async (data: { recipientId: string; text: string }) => {
      const { recipientId, text } = data;
      if (!recipientId || !text) return;

      try {
        // Find or create conversation
        let conversation = await Conversation.findOne({
          participants: { $all: [userId, recipientId] },
        });

        if (!conversation) {
          conversation = new Conversation({
            participants: [userId, recipientId],
          });
          await conversation.save();
        }

        const message = new Message({
          conversationId: conversation._id,
          senderId: userId,
          text,
        });
        await message.save();

        conversation.updatedAt = new Date();
        await conversation.save();

        const populatedMessage = await Message.findById(message._id).populate({
          path: 'senderId',
          select: 'username',
        });

        const payload = {
          message: populatedMessage,
          conversationId: conversation._id.toString(),
        };

        // Emit to sender
        socket.emit('message-receive', payload);

        // Emit to recipient if online
        const recipientSocketId = onlineUsers.get(recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('message-receive', payload);
        }
      } catch (error) {
        console.error('Error handling socket message:', error);
      }
    });

    // Handle typing indicator
    socket.on('typing', (data: { recipientId: string }) => {
      const recipientSocketId = onlineUsers.get(data.recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('typing', { senderId: userId });
      }
    });

    // Handle stop typing indicator
    socket.on('stop-typing', (data: { recipientId: string }) => {
      const recipientSocketId = onlineUsers.get(data.recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('stop-typing', { senderId: userId });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
      // Broadcast user offline status
      io.emit('user-offline', { userId });
      console.log(`Socket Disconnected: User ${userId}`);
    });
  });
};
