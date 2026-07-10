import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Video,
  Plus,
  Key,
  History,
  LogOut,
  VideoOff,
  ClipboardCopy,
  Calendar,
  Lock,
} from 'lucide-react';
import type { RootState } from '../redux/store';

import { logout } from '../redux/slices/authSlice';
import { resetMeeting, setMeetingInfo } from '../redux/slices/meetingSlice';
import { createMeeting, joinMeeting, getMeetingHistory } from '../services/meetingService';
import { Button } from '../components/Shared/Button';
import { Input } from '../components/Shared/Input';

interface MeetingHistoryRecord {
  _id: string;
  roomId: string;
  title: string;
  createdAt: string;
  passcode?: string;
  isLocked?: boolean;
}

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state: RootState) => state.auth.user);

  // Form states
  const [createTitle, setCreateTitle] = useState('');
  const [createPasscode, setCreatePasscode] = useState('');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [joinPasscode, setJoinPasscode] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [history, setHistory] = useState<{ hosted: MeetingHistoryRecord[]; joined: MeetingHistoryRecord[] }>({
    hosted: [],
    joined: [],
  });

  // Load history on mount
  useEffect(() => {
    dispatch(resetMeeting()); // reset room session state
    fetchHistory();
  }, [dispatch]);

  const fetchHistory = async () => {
    try {
      const data = await getMeetingHistory();
      if (data.success) {
        setHistory({
          hosted: data.history.hosted,
          joined: data.history.joined,
        });
      }
    } catch (err) {
      console.error('Failed to load meeting history:', err);
    }
  };

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createTitle) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const data = await createMeeting(createTitle, createPasscode);
      if (data.success) {
        dispatch(
          setMeetingInfo({
            roomId: data.meeting.roomId,
            title: data.meeting.title,
            hostId: data.meeting.host,
            isHost: true,
            isLocked: data.meeting.isLocked,
          })
        );
        navigate(`/room/${data.meeting.roomId}`);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to create meeting room');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinRoomId) return;

    // Clean roomId (strip out whitespaces or full URL if pasted)
    let cleanRoomId = joinRoomId.trim();
    if (cleanRoomId.includes('/room/')) {
      cleanRoomId = cleanRoomId.split('/room/')[1].split('?')[0];
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const data = await joinMeeting(cleanRoomId, joinPasscode);
      if (data.success) {
        dispatch(
          setMeetingInfo({
            roomId: data.meeting.roomId,
            title: data.meeting.title,
            hostId: data.meeting.host,
            isHost: data.meeting.host === user?._id,
            isLocked: data.meeting.isLocked,
          })
        );
        navigate(`/room/${data.meeting.roomId}`);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to join meeting room. Check room ID or passcode.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <div className="relative min-h-screen bg-dark-900 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-dark-800/40 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-1.5 rounded-lg">
              <Video className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              CollabHub
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 border border-slate-700/60 bg-dark-800/60 rounded-xl px-3 py-1.5">
              <img
                src={user?.avatar || 'https://ui-avatars.com/api/?name=User'}
                alt="Avatar"
                className="w-7 h-7 rounded-full border border-blue-500/30"
              />
              <span className="text-sm font-semibold text-slate-200">{user?.name}</span>
            </div>

            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-rose-400 hover:text-rose-300">
              <LogOut className="w-4 h-4 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-6 py-10 flex-grow grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
        {/* Left Side: Create / Join Actions */}
        <div className="lg:col-span-7 space-y-6">
          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Create Meeting */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
              <div>
                <div className="bg-blue-500/10 border border-blue-500/20 p-2.5 rounded-xl inline-block mb-4">
                  <Plus className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-white">New Meeting</h3>
                <p className="text-sm text-slate-400 mt-1 mb-6">Create a collaboration room instantly</p>
              </div>

              <form onSubmit={handleCreateMeeting} className="space-y-4 mt-auto">
                <Input
                  id="create-title"
                  type="text"
                  placeholder="Meeting Title"
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  required
                />
                <Input
                  id="create-passcode"
                  type="text"
                  placeholder="Passcode (Optional)"
                  value={createPasscode}
                  onChange={(e) => setCreatePasscode(e.target.value)}
                  icon={<Lock className="w-4 h-4 text-slate-500" />}
                />
                <Button type="submit" className="w-full" loading={loading}>
                  Create Room
                </Button>
              </form>
            </div>

            {/* Join Meeting */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
              <div>
                <div className="bg-indigo-500/10 border border-indigo-500/20 p-2.5 rounded-xl inline-block mb-4">
                  <Key className="w-6 h-6 text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Join Meeting</h3>
                <p className="text-sm text-slate-400 mt-1 mb-6">Enter meeting room code or link</p>
              </div>

              <form onSubmit={handleJoinMeeting} className="space-y-4 mt-auto">
                <Input
                  id="join-room-id"
                  type="text"
                  placeholder="abc-defg-hij"
                  value={joinRoomId}
                  onChange={(e) => setJoinRoomId(e.target.value)}
                  required
                />
                <Input
                  id="join-passcode"
                  type="text"
                  placeholder="Room Passcode (If required)"
                  value={joinPasscode}
                  onChange={(e) => setJoinPasscode(e.target.value)}
                  icon={<Lock className="w-4 h-4 text-slate-500" />}
                />
                <Button type="submit" variant="secondary" className="w-full" loading={loading}>
                  Join Room
                </Button>
              </form>
            </div>
          </div>

          {/* Quick instructions */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800/40">
            <h4 className="text-sm font-semibold text-white mb-2">💡 Quick Tip for presentations</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Open a second private window, log in with a different user credentials, and copy the room code to test the peer-to-peer WebRTC video mesh grid and real-time whiteboard sync.
            </p>
          </div>
        </div>

        {/* Right Side: Meeting History Log */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-slate-800/80 flex flex-col max-h-[600px] overflow-hidden">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-800/80">
            <History className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-bold text-white">Meeting History</h3>
          </div>

          <div className="overflow-y-auto space-y-4 flex-grow pr-1">
            {history.hosted.length === 0 && history.joined.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                <VideoOff className="w-10 h-10 mb-2 stroke-[1.5]" />
                <span className="text-sm font-medium">No meetings logged yet</span>
              </div>
            ) : (
              <>
                {history.hosted.map((meet) => (
                  <div
                    key={meet._id}
                    className="p-4 rounded-xl bg-slate-800/35 hover:bg-slate-800/60 border border-slate-800 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-100">{meet.title}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(meet.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                      <div className="text-[11px] font-mono text-blue-400 mt-1 select-all">{meet.roomId}</div>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(meet.roomId);
                      }}
                      title="Copy Room ID"
                      className="p-2 rounded-lg bg-dark-900/60 hover:bg-blue-600/20 text-slate-400 hover:text-blue-400 border border-slate-700/40 transition-colors"
                    >
                      <ClipboardCopy className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {history.joined.map((meet) => (
                  <div
                    key={meet._id}
                    className="p-4 rounded-xl bg-slate-800/20 border border-slate-800/60 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-300">{meet.title}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(meet.createdAt).toLocaleDateString()}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-1">{meet.roomId}</div>
                    </div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700/30">
                      Guest
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
export default Dashboard;
