import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Send, Lock, Globe, MessageSquare } from 'lucide-react';
import type { RootState } from '../redux/store';
import type { ChatMessage } from '../redux/slices/chatSlice';
import { addMessage, addTypingUser, removeTypingUser } from '../redux/slices/chatSlice';
import { getSocket } from '../hooks/useSocket';

export const ChatSidebar: React.FC = () => {
  const dispatch = useDispatch();
  const socket = getSocket();

  const user = useSelector((state: RootState) => state.auth.user);
  const messages = useSelector((state: RootState) => state.chat.messages);
  const typingUsers = useSelector((state: RootState) => state.chat.typingUsers);
  const participants = useSelector((state: RootState) => state.meeting.participants);

  const [inputText, setInputText] = useState('');
  const [targetSocketId, setTargetSocketId] = useState<string>('all'); // 'all' or specific socketId
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<any>(null);


  // Emojis list
  const quickEmojis = ['👍', '❤️', '😂', '😮', '🎉', '👏'];

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  // Setup socket listeners
  useEffect(() => {
    socket.on('receive-message', (msg: ChatMessage) => {
      dispatch(addMessage(msg));
    });

    socket.on('typing-indicator', ({ socketId, username, isTyping }: any) => {
      if (isTyping) {
        dispatch(addTypingUser({ socketId, username }));
      } else {
        dispatch(removeTypingUser(socketId));
      }
    });

    return () => {
      socket.off('receive-message');
      socket.off('typing-indicator');
    };
  }, [socket, dispatch]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !user) return;

    const isPrivate = targetSocketId !== 'all';
    const recipient = participants.find((p) => p.socketId === targetSocketId);

    const messageData = {
      senderId: user._id,
      senderName: user.name,
      text: inputText.trim(),
      isPrivate,
      recipientSocketId: isPrivate ? targetSocketId : undefined,
      recipientName: isPrivate ? recipient?.username : undefined,
    };

    // Emit chat event
    socket.emit('send-message', messageData);

    setInputText('');
    stopTyping();
  };

  // Typing indicators logic
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);

    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing-indicator', { isTyping: true });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 2000);
  };

  const stopTyping = () => {
    setIsTyping(false);
    socket.emit('typing-indicator', { isTyping: false });
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const appendEmoji = (emoji: string) => {
    setInputText((prev) => prev + emoji);
  };

  return (
    <div className="flex flex-col h-full bg-dark-800 border border-slate-800 rounded-2xl overflow-hidden glass">
      {/* Title */}
      <div className="flex items-center gap-2 p-4 border-b border-slate-800 bg-dark-800/60">
        <MessageSquare className="w-5 h-5 text-blue-400" />
        <span className="font-bold text-white text-sm">Room Chat</span>
      </div>

      {/* Messages view */}
      <div className="flex-grow overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 py-10">
            <MessageSquare className="w-8 h-8 mb-2 stroke-[1.5]" />
            <span className="text-xs font-semibold">Welcome to the chatroom!</span>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isSelf = msg.senderId === user?._id;

            return (
              <div key={index} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
                {/* Sender Name & Badge */}
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-[10px] text-slate-400 font-semibold">{msg.senderName}</span>
                  {msg.isPrivate && (
                    <span className="inline-flex items-center text-[9px] font-bold text-amber-400 bg-amber-400/10 border border-amber-500/20 px-1 rounded gap-0.5">
                      <Lock className="w-2.5 h-2.5" />
                      Private
                    </span>
                  )}
                </div>

                {/* Message Bubble */}
                <div
                  className={`px-3 py-2 rounded-2xl text-xs max-w-[85%] break-words leading-relaxed ${
                    isSelf
                      ? msg.isPrivate
                        ? 'bg-amber-600 text-white rounded-tr-none'
                        : 'bg-blue-600 text-white rounded-tr-none'
                      : msg.isPrivate
                      ? 'bg-amber-900/40 text-amber-200 border border-amber-500/10 rounded-tl-none'
                      : 'bg-slate-800 text-slate-100 border border-slate-700/40 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Time */}
                <span className="text-[9px] text-slate-500 mt-1 select-none">
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing Users Panel */}
      {typingUsers.length > 0 && (
        <div className="px-4 py-1 text-[11px] text-slate-400 bg-dark-800/80 font-medium animate-pulse flex items-center gap-1">
          <span>✍️</span>
          <span>
            {typingUsers.map((u) => u.username).join(', ')}{' '}
            {typingUsers.length === 1 ? 'is' : 'are'} typing...
          </span>
        </div>
      )}

      {/* Input bar */}
      <div className="p-3 bg-dark-800/50 border-t border-slate-800/80 flex flex-col gap-2">
        {/* Quick Emojis & Target Destination */}
        <div className="flex items-center justify-between gap-2">
          {/* Destination Selector */}
          <div className="flex items-center gap-1.5 border border-slate-700/50 rounded-lg px-2 py-0.5 bg-dark-900 text-slate-400 hover:text-white transition-colors cursor-pointer select-none">
            {targetSocketId === 'all' ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3 text-amber-400" />}
            <select
              value={targetSocketId}
              onChange={(e) => setTargetSocketId(e.target.value)}
              className="bg-transparent text-[10px] font-bold focus:outline-none cursor-pointer text-slate-300 pr-1"
            >
              <option value="all" className="bg-slate-900 text-white">Everyone</option>
              {participants.map((p) => (
                <option key={p.socketId} value={p.socketId} className="bg-slate-900 text-white">
                  Direct: {p.username}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Emojis toolbar */}
          <div className="flex gap-1">
            {quickEmojis.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => appendEmoji(e)}
                className="text-xs hover:scale-125 transition-transform"
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* Input box */}
        <form onSubmit={handleSend} className="relative flex items-center">
          <input
            type="text"
            placeholder={targetSocketId === 'all' ? 'Message everyone...' : 'Send private message...'}
            value={inputText}
            onChange={handleInputChange}
            className="w-full bg-dark-900 border border-slate-700/60 rounded-xl text-xs pl-4 pr-10 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 text-slate-100 placeholder-slate-500"
          />
          <button
            type="submit"
            className="absolute right-2.5 p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
export default ChatSidebar;
