import { useState, useEffect, useRef } from 'react';
import { API } from '../api/axios';
import { Conversation, Message } from '../types';
import { useAuthStore } from '../store/authStore';
import { useSocketStore } from '../store/socketStore';
import { MessageSquare, Send, ChevronRight } from 'lucide-react';

export default function ChatPage() {
  const { user } = useAuthStore();
  const {
    messages,
    sendMessage,
    sendTyping,
    sendStopTyping,
    onlineUsers,
    typingUsers,
    setMessages,
  } = useSocketStore();

  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [inputText, setInputText] = useState('');
  const [typingTimeout, setTypingTimeout] = useState<any>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchConversations = async () => {
    try {
      const { data } = await API.get('/chat/conversations');
      setConversations(data.conversations);
    } catch (err) {
      console.error('Error fetching conversations:', err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [messages]);

  useEffect(() => {
    const fetchChatHistory = async () => {
      if (!activeConv) return;
      try {
        const { data } = await API.get(`/chat/messages/${activeConv._id}`);
        setMessages(data.messages);
      } catch (err) {
        console.error('Error loading chat messages:', err);
      }
    };
    fetchChatHistory();
  }, [activeConv, setMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getRecipient = (conv: Conversation) => {
    return conv.participants.find((p) => p._id !== user?.id);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const recipient = getRecipient(activeConv!);
    if (!inputText.trim() || !recipient) return;

    sendMessage(recipient._id, inputText);
    setInputText('');
    sendStopTyping(recipient._id);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    const recipient = getRecipient(activeConv!);
    if (!recipient) return;

    sendTyping(recipient._id);

    if (typingTimeout) clearTimeout(typingTimeout);
    
    const timeout = setTimeout(() => {
      sendStopTyping(recipient._id);
    }, 2000);
    setTypingTimeout(timeout);
  };

  const activeRecipient = activeConv ? getRecipient(activeConv) : null;
  const isRecipientOnline = activeRecipient ? onlineUsers.includes(activeRecipient._id) : false;
  const isRecipientTyping = activeRecipient ? typingUsers[activeRecipient._id] : false;

  return (
    <div className="flex h-screen bg-[#0B0A0F] text-foreground font-sans">
      {/* ==================== ACTIVE CHATS (LEFT) ==================== */}
      <div className={`w-full md:w-80 border-r border-white/5 flex flex-col h-full bg-[#13111A]/20 ${activeConv ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-white/5 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-purple-400" />
          <span className="text-xs uppercase font-bold tracking-widest text-slate-300">Conversations</span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
          {conversations.length === 0 ? (
            <p className="text-[10px] text-muted text-center py-8">No chats active.</p>
          ) : (
            conversations.map((conv) => {
              const recipient = getRecipient(conv);
              const isOnline = recipient ? onlineUsers.includes(recipient._id) : false;
              if (!recipient) return null;

              return (
                <div
                  key={conv._id}
                  onClick={() => setActiveConv(conv)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${
                    activeConv?._id === conv._id
                      ? 'bg-white/5 border-white/10 text-white font-semibold'
                      : 'hover:bg-white/5 border-transparent text-muted hover:text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center font-bold text-purple-400 text-[10px]">
                        {recipient.username.substring(0, 2).toUpperCase()}
                      </div>
                      {isOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-background" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs text-white font-semibold truncate leading-tight">@{recipient.username}</span>
                      <span className="text-[9px] text-muted truncate mt-0.5">Active conversation</span>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-muted" />
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ==================== MESSENGER PORT (RIGHT) ==================== */}
      <div className={`flex-1 flex flex-col h-full bg-[#0B0A0F]/20 relative ${!activeConv ? 'hidden md:flex items-center justify-center p-6' : 'flex'}`}>
        
        {!activeConv ? (
          <div className="text-center flex flex-col gap-3 items-center max-w-sm border border-white/5 p-6 rounded-2xl bg-white/5 backdrop-blur-md">
            <MessageSquare className="w-8 h-8 text-slate-500" />
            <h3 className="font-bold text-xs uppercase tracking-widest text-slate-350">No chat active</h3>
            <p className="text-[10px] text-muted leading-relaxed">Select an active conversation channel from the list to start messaging in real time.</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="h-14 px-4 border-b border-white/5 flex justify-between items-center bg-white/5 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <button onClick={() => setActiveConv(null)} className="md:hidden text-[10px] font-bold text-purple-400 hover:underline mr-1 uppercase">
                  Back
                </button>
                <div className="relative">
                  <div className="w-8.5 h-8.5 rounded-xl bg-purple-500/10 flex items-center justify-center font-bold text-purple-400 text-xs">
                    {activeRecipient?.username.substring(0, 2).toUpperCase()}
                  </div>
                  {isRecipientOnline && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-background" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">@{activeRecipient?.username}</div>
                  <div className="text-[8px] text-muted mt-0.5">
                    {isRecipientOnline ? 'Online' : 'Offline'}
                  </div>
                </div>
              </div>
            </div>

            {/* Message log */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {messages.map((msg: Message) => {
                const isMe = msg.senderId?._id === user?.id || (msg.senderId as any) === user?.id;
                return (
                  <div
                    key={msg._id}
                    className={`flex flex-col max-w-[75%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 px-1">
                      <span className="text-[8px] text-slate-500">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div
                      className={`px-4 py-2.5 text-xs rounded-2xl ${
                        isMe
                          ? 'bg-purple-600 text-white rounded-br-none shadow-md shadow-purple-600/10'
                          : 'bg-white/5 border border-white/5 text-slate-200 rounded-bl-none'
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                );
              })}

              {/* Typing loader */}
              {isRecipientTyping && (
                <div className="self-start items-start max-w-[75%]">
                  <div className="px-3.5 py-2.5 bg-white/5 border border-white/5 rounded-2xl rounded-bl-none flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSend} className="p-3 border-t border-white/5 bg-[#13111A]/20 flex gap-2 items-center">
              <input
                type="text"
                value={inputText}
                onChange={handleInputChange}
                placeholder="Type a message..."
                className="flex-1 bg-slate-950 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="bg-purple-600 hover:bg-purple-500 text-white p-2 rounded-xl transition-all flex items-center justify-center flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
