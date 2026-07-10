import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import { Message } from '../types';

interface SocketState {
  socket: Socket | null;
  onlineUsers: string[];
  messages: Message[];
  typingUsers: { [userId: string]: boolean };
  connectSocket: (token: string) => void;
  disconnectSocket: () => void;
  sendMessage: (recipientId: string, text: string) => void;
  sendTyping: (recipientId: string) => void;
  sendStopTyping: (recipientId: string) => void;
  setMessages: (messages: Message[]) => void;
}

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  onlineUsers: [],
  messages: [],
  typingUsers: {},

  connectSocket: (token: string) => {
    const existingSocket = get().socket;
    if (existingSocket) return;

    const socket = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('Connected to socket server');
    });

    socket.on('online-users-list', (users: string[]) => {
      set({ onlineUsers: users });
    });

    socket.on('user-online', ({ userId }) => {
      set((state) => {
        if (state.onlineUsers.includes(userId)) return state;
        return { onlineUsers: [...state.onlineUsers, userId] };
      });
    });

    socket.on('user-offline', ({ userId }) => {
      set((state) => ({
        onlineUsers: state.onlineUsers.filter((id) => id !== userId),
      }));
    });

    socket.on('message-receive', ({ message }: { message: Message; conversationId: string }) => {
      set((state) => ({
        messages: [...state.messages, message],
      }));
    });

    socket.on('typing', ({ senderId }) => {
      set((state) => ({
        typingUsers: { ...state.typingUsers, [senderId]: true },
      }));
    });

    socket.on('stop-typing', ({ senderId }) => {
      set((state) => ({
        typingUsers: { ...state.typingUsers, [senderId]: false },
      }));
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null, onlineUsers: [], messages: [], typingUsers: {} });
    }
  },

  sendMessage: (recipientId: string, text: string) => {
    const socket = get().socket;
    if (socket) {
      socket.emit('message-send', { recipientId, text });
    }
  },

  sendTyping: (recipientId: string) => {
    const socket = get().socket;
    if (socket) {
      socket.emit('typing', { recipientId });
    }
  },

  sendStopTyping: (recipientId: string) => {
    const socket = get().socket;
    if (socket) {
      socket.emit('stop-typing', { recipientId });
    }
  },

  setMessages: (messages: Message[]) => {
    set({ messages });
  },
}));
