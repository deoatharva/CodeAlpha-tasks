import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface ChatMessage {
  senderId: string;
  senderName: string;
  senderSocketId: string;
  text: string;
  isPrivate: boolean;
  recipientSocketId?: string;
  createdAt: string;
}

interface TypingUser {
  socketId: string;
  username: string;
}

interface ChatState {
  messages: ChatMessage[];
  typingUsers: TypingUser[];
  activePrivateRecipient: { socketId: string; username: string } | null;
}

const initialState: ChatState = {
  messages: [],
  typingUsers: [],
  activePrivateRecipient: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    setMessages: (state, action: PayloadAction<ChatMessage[]>) => {
      state.messages = action.payload;
    },
    addTypingUser: (state, action: PayloadAction<TypingUser>) => {
      if (!state.typingUsers.some((u) => u.socketId === action.payload.socketId)) {
        state.typingUsers.push(action.payload);
      }
    },
    removeTypingUser: (state, action: PayloadAction<string>) => {
      state.typingUsers = state.typingUsers.filter((u) => u.socketId !== action.payload);
    },
    setActivePrivateRecipient: (state, action: PayloadAction<{ socketId: string; username: string } | null>) => {
      state.activePrivateRecipient = action.payload;
    },
    clearChat: (state) => {
      state.messages = [];
      state.typingUsers = [];
      state.activePrivateRecipient = null;
    },
  },
});

export const {
  addMessage,
  setMessages,
  addTypingUser,
  removeTypingUser,
  setActivePrivateRecipient,
  clearChat,
} = chatSlice.actions;

export default chatSlice.reducer;
