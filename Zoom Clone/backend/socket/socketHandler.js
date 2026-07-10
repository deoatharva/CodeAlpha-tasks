const Participant = require('../models/Participant');
const Meeting = require('../models/Meeting');

module.exports = function (io) {
  // Map of socketId to current room details for quick lookup
  const socketRoomMap = {};

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // 1. Join Room Event
    socket.on('join-room', async ({ roomId, userId, username, audioEnabled, videoEnabled }) => {
      try {
        // Find if meeting is locked
        const meeting = await Meeting.findOne({ roomId });
        if (meeting && meeting.isLocked && meeting.host.toString() !== userId) {
          socket.emit('error-msg', 'Meeting is locked by the host.');
          return;
        }

        // Join Socket.io room
        socket.join(roomId);
        socketRoomMap[socket.id] = { roomId, userId, username };

        // Determine if this user is the host
        const isHost = meeting ? meeting.host.toString() === userId : false;

        // Upsert Participant record
        await Participant.findOneAndUpdate(
          { meetingId: roomId, user: userId },
          {
            socketId: socket.id,
            role: isHost ? 'host' : 'participant',
            audioEnabled: audioEnabled !== undefined ? audioEnabled : true,
            videoEnabled: videoEnabled !== undefined ? videoEnabled : true,
            handRaised: false,
            leftAt: null,
            joinedAt: Date.now()
          },
          { upsert: true, new: true }
        );

        // Fetch current active participants in this room (excluding the current user)
        const participants = await Participant.find({
          meetingId: roomId,
          leftAt: null,
          socketId: { $ne: socket.id }
        }).populate('user', 'name email avatar');

        // Map participants for the frontend
        const activeUsersList = participants.map((p) => ({
          socketId: p.socketId,
          userId: p.user._id,
          username: p.user.name,
          avatar: p.user.avatar,
          role: p.role,
          audioEnabled: p.audioEnabled,
          videoEnabled: p.videoEnabled,
          handRaised: p.handRaised,
        }));

        // Send active users list to the user who joined
        socket.emit('active-users', activeUsersList);

        // Send own details to current user
        socket.emit('join-success', {
          socketId: socket.id,
          role: isHost ? 'host' : 'participant'
        });

        // Broadcast to other users in the room that a new participant joined
        socket.to(roomId).emit('user-joined', {
          socketId: socket.id,
          userId,
          username,
          role: isHost ? 'host' : 'participant',
          audioEnabled: audioEnabled !== undefined ? audioEnabled : true,
          videoEnabled: videoEnabled !== undefined ? videoEnabled : true,
          handRaised: false
        });

        console.log(`User ${username} (${userId}) joined room ${roomId}`);
      } catch (err) {
        console.error('Error on join-room:', err);
        socket.emit('error-msg', 'Server error joining meeting.');
      }
    });

    // 2. WebRTC Signaling Relay
    // Relays offers, answers, or ICE candidates to a specific socket
    socket.on('relay-signal', ({ targetSocketId, signalData }) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        io.to(targetSocketId).emit('relay-signal', {
          senderSocketId: socket.id,
          signalData,
        });
      }
    });

    // 3. Real-Time Chat (Public and Private)
    socket.on('send-message', async (messageData) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        const { roomId } = roomInfo;
        
        if (messageData.isPrivate && messageData.recipientSocketId) {
          // Send to specific target socket
          io.to(messageData.recipientSocketId).emit('receive-message', {
            ...messageData,
            senderSocketId: socket.id,
            createdAt: new Date().toISOString()
          });
          // Also echo back to the sender
          socket.emit('receive-message', {
            ...messageData,
            senderSocketId: socket.id,
            createdAt: new Date().toISOString()
          });
        } else {
          // Public message, broadcast to room (including sender)
          io.to(roomId).emit('receive-message', {
            ...messageData,
            senderSocketId: socket.id,
            createdAt: new Date().toISOString()
          });
        }
      }
    });

    // 4. Typing Indicator
    socket.on('typing-indicator', ({ isTyping }) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        socket.to(roomInfo.roomId).emit('typing-indicator', {
          socketId: socket.id,
          username: roomInfo.username,
          isTyping
        });
      }
    });

    // 5. Collaborative Whiteboard sync
    socket.on('whiteboard-draw', (drawData) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        socket.to(roomInfo.roomId).emit('whiteboard-draw', drawData);
      }
    });

    socket.on('whiteboard-clear', () => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        socket.to(roomInfo.roomId).emit('whiteboard-clear');
      }
    });

    socket.on('whiteboard-undo', () => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        socket.to(roomInfo.roomId).emit('whiteboard-undo');
      }
    });

    socket.on('whiteboard-redo', () => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        socket.to(roomInfo.roomId).emit('whiteboard-redo');
      }
    });

    // 6. Media State Toggles
    socket.on('toggle-audio', async ({ enabled }) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        await Participant.findOneAndUpdate(
          { socketId: socket.id, leftAt: null },
          { audioEnabled: enabled }
        );
        socket.to(roomInfo.roomId).emit('toggle-audio', {
          socketId: socket.id,
          enabled
        });
      }
    });

    socket.on('toggle-video', async ({ enabled }) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        await Participant.findOneAndUpdate(
          { socketId: socket.id, leftAt: null },
          { videoEnabled: enabled }
        );
        socket.to(roomInfo.roomId).emit('toggle-video', {
          socketId: socket.id,
          enabled
        });
      }
    });

    // 7. Screen Sharing Events
    socket.on('share-screen', () => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        socket.to(roomInfo.roomId).emit('share-screen', {
          socketId: socket.id,
          username: roomInfo.username
        });
      }
    });

    socket.on('stop-screen-share', () => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        socket.to(roomInfo.roomId).emit('stop-screen-share', {
          socketId: socket.id
        });
      }
    });

    // 8. Hand Raise Event
    socket.on('raise-hand', async ({ raised }) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        await Participant.findOneAndUpdate(
          { socketId: socket.id, leftAt: null },
          { handRaised: raised }
        );
        io.to(roomInfo.roomId).emit('raise-hand', {
          socketId: socket.id,
          username: roomInfo.username,
          raised
        });
      }
    });

    // 9. Host Room Locking
    socket.on('toggle-room-lock', async ({ locked }) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        const { roomId, userId } = roomInfo;
        const meeting = await Meeting.findOne({ roomId });
        
        // Confirm requester is host
        if (meeting && meeting.host.toString() === userId) {
          meeting.isLocked = locked;
          await meeting.save();
          io.to(roomId).emit('room-lock-changed', { locked });
        }
      }
    });

    // 10. Host Kick Participant
    socket.on('kick-participant', async ({ targetSocketId }) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        const { roomId, userId } = roomInfo;
        const meeting = await Meeting.findOne({ roomId });
        
        // Confirm requester is host
        if (meeting && meeting.host.toString() === userId) {
          io.to(targetSocketId).emit('kicked');
          const targetSocket = io.sockets.sockets.get(targetSocketId);
          if (targetSocket) {
            targetSocket.leave(roomId);
          }
        }
      }
    });

    // 11. File Share Notification Relay
    socket.on('file-uploaded', (fileData) => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        socket.to(roomInfo.roomId).emit('file-uploaded', fileData);
      }
    });

    // 12. Disconnection Handler
    socket.on('disconnect', async () => {
      const roomInfo = socketRoomMap[socket.id];
      if (roomInfo) {
        const { roomId, username, userId } = roomInfo;
        
        // Mark participant as left in database
        await Participant.findOneAndUpdate(
          { socketId: socket.id, leftAt: null },
          { leftAt: Date.now() }
        );

        // Notify other room members
        socket.to(roomId).emit('user-left', {
          socketId: socket.id,
          userId,
          username,
        });

        // Clean map
        delete socketRoomMap[socket.id];
        console.log(`User ${username} (${userId}) disconnected from room ${roomId}`);
      }
    });
  });
};
