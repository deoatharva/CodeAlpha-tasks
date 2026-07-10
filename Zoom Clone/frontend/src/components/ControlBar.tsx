import React, { useEffect, useState } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  MonitorOff,
  MessageSquare,
  Layout,
  Paperclip,
  Users,
  Hand,
  PhoneOff,
  Clock,
} from 'lucide-react';

interface ControlBarProps {
  // Media Statuses
  audioEnabled: boolean;
  onToggleAudio: () => void;
  videoEnabled: boolean;
  onToggleVideo: () => void;
  screenShareEnabled: boolean;
  onToggleScreenShare: () => void;
  handRaised: boolean;
  onToggleHand: () => void;

  // Active sidebars / workspace toggles
  activeSidebar: 'chat' | 'files' | 'participants' | 'none';
  onToggleSidebar: (sidebar: 'chat' | 'files' | 'participants') => void;
  whiteboardOpen: boolean;
  onToggleWhiteboard: () => void;

  // Exit
  onLeaveMeeting: () => void;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  audioEnabled,
  onToggleAudio,
  videoEnabled,
  onToggleVideo,
  screenShareEnabled,
  onToggleScreenShare,
  handRaised,
  onToggleHand,
  activeSidebar,
  onToggleSidebar,
  whiteboardOpen,
  onToggleWhiteboard,
  onLeaveMeeting,
}) => {
  const [seconds, setSeconds] = useState(0);

  // Meeting Timer ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Time formatter: "hh:mm:ss" or "mm:ss"
  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const pad = (n: number) => n.toString().padStart(2, '0');

    if (hrs > 0) {
      return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }
    return `${pad(mins)}:${pad(secs)}`;
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-dark-800 border border-slate-800 rounded-2xl glass-panel shadow-2xl">
      {/* 1. Left Section: Meeting Timer widget */}
      <div className="flex items-center gap-2 text-slate-300 font-mono text-sm px-3.5 py-2 rounded-xl bg-slate-900/60 border border-slate-700/30">
        <Clock className="w-4 h-4 text-blue-400" />
        <span>{formatTime(seconds)}</span>
      </div>

      {/* 2. Middle Section: Media Stream Controls */}
      <div className="flex items-center gap-3">
        {/* Toggle Audio */}
        <button
          onClick={onToggleAudio}
          className={`p-3 rounded-xl border transition-all duration-200 active:scale-95 ${
            audioEnabled
              ? 'bg-slate-900 border-slate-700/60 text-slate-200 hover:bg-slate-800/80 hover:text-white'
              : 'bg-rose-600/25 border-rose-500/30 text-rose-400 hover:bg-rose-600/35 hover:text-rose-300'
          }`}
          title={audioEnabled ? 'Mute Mic' : 'Unmute Mic'}
        >
          {audioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        {/* Toggle Video */}
        <button
          onClick={onToggleVideo}
          className={`p-3 rounded-xl border transition-all duration-200 active:scale-95 ${
            videoEnabled
              ? 'bg-slate-900 border-slate-700/60 text-slate-200 hover:bg-slate-800/80 hover:text-white'
              : 'bg-rose-600/25 border-rose-500/30 text-rose-400 hover:bg-rose-600/35 hover:text-rose-300'
          }`}
          title={videoEnabled ? 'Turn Camera Off' : 'Turn Camera On'}
        >
          {videoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        {/* Toggle Screen Share */}
        <button
          onClick={onToggleScreenShare}
          className={`p-3 rounded-xl border transition-all duration-200 active:scale-95 ${
            screenShareEnabled
              ? 'bg-blue-600/25 border-blue-500/30 text-blue-400 hover:bg-blue-600/35 hover:text-blue-300'
              : 'bg-slate-900 border-slate-700/60 text-slate-200 hover:bg-slate-800/80 hover:text-white'
          }`}
          title={screenShareEnabled ? 'Stop Screen Share' : 'Share Screen'}
        >
          {screenShareEnabled ? <MonitorOff className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
        </button>

        {/* Raise Hand Toggle */}
        <button
          onClick={onToggleHand}
          className={`p-3 rounded-xl border transition-all duration-200 active:scale-95 ${
            handRaised
              ? 'bg-amber-600/25 border-amber-500/30 text-amber-400 hover:bg-amber-600/35 hover:text-amber-300'
              : 'bg-slate-900 border-slate-700/60 text-slate-200 hover:bg-slate-800/80 hover:text-white'
          }`}
          title={handRaised ? 'Lower Hand' : 'Raise Hand'}
        >
          <Hand className={`w-5 h-5 ${handRaised ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* 3. Right Section: Collaboration Workspace Panels */}
      <div className="flex items-center gap-3">
        {/* Whiteboard canvas Toggle */}
        <button
          onClick={onToggleWhiteboard}
          className={`p-3 rounded-xl border transition-all duration-200 active:scale-95 ${
            whiteboardOpen
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900 border-slate-700/60 text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
          }`}
          title="Toggle Whiteboard"
        >
          <Layout className="w-5 h-5" />
        </button>

        {/* Chat Panel Toggle */}
        <button
          onClick={() => onToggleSidebar('chat')}
          className={`p-3 rounded-xl border transition-all duration-200 active:scale-95 ${
            activeSidebar === 'chat'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900 border-slate-700/60 text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
          }`}
          title="Toggle Chat"
        >
          <MessageSquare className="w-5 h-5" />
        </button>

        {/* File share Panel Toggle */}
        <button
          onClick={() => onToggleSidebar('files')}
          className={`p-3 rounded-xl border transition-all duration-200 active:scale-95 ${
            activeSidebar === 'files'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900 border-slate-700/60 text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
          }`}
          title="Toggle File Sharing"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Participants Panel Toggle */}
        <button
          onClick={() => onToggleSidebar('participants')}
          className={`p-3 rounded-xl border transition-all duration-200 active:scale-95 ${
            activeSidebar === 'participants'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900 border-slate-700/60 text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
          }`}
          title="Toggle Participants"
        >
          <Users className="w-5 h-5" />
        </button>

        {/* Separator line */}
        <div className="w-[1px] h-8 bg-slate-800 hidden sm:block" />

        {/* End / Leave call button */}
        <button
          onClick={onLeaveMeeting}
          className="p-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-500/20 active:scale-95 transition-all duration-200"
          title="Leave Meeting"
        >
          <PhoneOff className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
export default ControlBar;
