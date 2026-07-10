import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { MicOff, Hand, Volume2 } from 'lucide-react';
import type { RootState } from '../redux/store';

interface VideoPlayerProps {
  stream: MediaStream;
  muted?: boolean;
  username: string;
  avatar: string;
  audioEnabled: boolean;
  videoEnabled: boolean;
  handRaised: boolean;
  isActiveSpeaker: boolean;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  stream,
  muted = false,
  username,
  avatar,
  audioEnabled,
  videoEnabled,
  handRaised,
  isActiveSpeaker,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div
      className={`relative w-full h-full rounded-2xl overflow-hidden bg-slate-900 border transition-all duration-300 ${
        isActiveSpeaker ? 'border-blue-500 shadow-lg shadow-blue-500/20 ring-2 ring-blue-500/40' : 'border-slate-800'
      }`}
    >
      {/* Video element */}
      {videoEnabled ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className="w-full h-full object-cover video-fit"
        />
      ) : (
        /* Camera Off Fallback Card */
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/80 gap-3">
          <img
            src={avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}`}
            alt={username}
            className="w-20 h-20 rounded-full border border-slate-700 shadow-xl"
          />
          <span className="text-sm font-semibold text-slate-400">Camera Off</span>
        </div>
      )}

      {/* Overlays */}
      {/* Bottom Name Card */}
      <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-sm text-xs font-semibold text-white flex items-center gap-2 max-w-[80%] truncate">
        <span>{username} {muted ? '(You)' : ''}</span>
        {!audioEnabled && <MicOff className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
      </div>

      {/* Active Speaker Icon */}
      {isActiveSpeaker && audioEnabled && (
        <div className="absolute top-3 right-3 p-1.5 rounded-full bg-blue-600 text-white animate-pulse">
          <Volume2 className="w-4 h-4" />
        </div>
      )}

      {/* Hand Raised overlay */}
      {handRaised && (
        <div className="absolute top-3 left-3 p-2 rounded-xl bg-amber-500 text-white animate-bounce-slow flex items-center gap-1 shadow-lg">
          <Hand className="w-4 h-4 fill-current" />
          <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">Hand Raised</span>
        </div>
      )}
    </div>
  );
};

interface VideoGridProps {
  localStream: MediaStream | null;
  remoteStreams: { [socketId: string]: MediaStream };
}

export const VideoGrid: React.FC<VideoGridProps> = ({ localStream, remoteStreams }) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const participants = useSelector((state: RootState) => state.meeting.participants);
  const localAudioEnabled = useSelector((state: RootState) => state.meeting.localAudioEnabled);
  const localVideoEnabled = useSelector((state: RootState) => state.meeting.localVideoEnabled);
  const activeSpeakerSocketId = useSelector((state: RootState) => state.meeting.activeSpeakerSocketId);

  // Compute number of active streams (1 local + N remote)
  const totalStreamsCount = (localStream ? 1 : 0) + Object.keys(remoteStreams).length;

  // Decide grid class based on stream count
  const getGridClass = () => {
    if (totalStreamsCount <= 1) return 'grid-cols-1';
    if (totalStreamsCount === 2) return 'grid-cols-1 md:grid-cols-2';
    if (totalStreamsCount <= 4) return 'grid-cols-1 sm:grid-cols-2';
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  };

  return (
    <div className={`grid gap-4 w-full h-full p-1 min-h-[260px] ${getGridClass()}`}>
      {/* 1. Render Local Stream */}
      {localStream && user && (
        <VideoPlayer
          stream={localStream}
          muted={true}
          username={user.name}
          avatar={user.avatar}
          audioEnabled={localAudioEnabled}
          videoEnabled={localVideoEnabled}
          handRaised={false} // Local hand state can be determined or just false
          isActiveSpeaker={false} // Don't highlight self as speaker
        />
      )}

      {/* 2. Render Remote Streams */}
      {Object.keys(remoteStreams).map((socketId) => {
        const stream = remoteStreams[socketId];
        const peer = participants.find((p) => p.socketId === socketId);

        return (
          <VideoPlayer
            key={socketId}
            stream={stream}
            muted={false}
            username={peer?.username || 'Collaborator'}
            avatar={peer?.avatar || ''}
            audioEnabled={peer?.audioEnabled ?? true}
            videoEnabled={peer?.videoEnabled ?? true}
            handRaised={peer?.handRaised ?? false}
            isActiveSpeaker={activeSpeakerSocketId === socketId}
          />
        );
      })}
    </div>
  );
};
export default VideoGrid;
