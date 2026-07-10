import React from 'react';
import { useSelector } from 'react-redux';
import {
  Users,
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  Hand,
  UserX,
  VolumeX,
  Copy,
  Lock,
  Unlock,
  Shield,
} from 'lucide-react';
import type { RootState } from '../redux/store';
import { getSocket } from '../hooks/useSocket';

export const ParticipantsPanel: React.FC<{ roomId: string; onAddToast: (msg: string, type: 'success' | 'error' | 'info') => void }> = ({
  roomId,
  onAddToast,
}) => {
  const socket = getSocket();
  const user = useSelector((state: RootState) => state.auth.user);
  const participants = useSelector((state: RootState) => state.meeting.participants);
  const isHost = useSelector((state: RootState) => state.meeting.isHost);
  const isLocked = useSelector((state: RootState) => state.meeting.isLocked);

  const inviteLink = `${window.location.origin}/room/${roomId}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    onAddToast('Meeting invite link copied!', 'success');
  };

  const handleToggleRoomLock = () => {
    if (!isHost) return;
    const newLockState = !isLocked;
    socket.emit('toggle-room-lock', { locked: newLockState });
    onAddToast(newLockState ? 'Meeting room is locked.' : 'Meeting room is unlocked.', 'info');
  };

  const handleMuteParticipant = (targetSocketId: string, username: string) => {
    if (!isHost) return;
    // Emit dynamic direct message or broadcast to mute the peer
    socket.emit('send-message', {
      senderId: user?._id || '',
      senderName: 'Host Admin',
      text: `/mute`, // Custom command intercepted by client
      isPrivate: true,
      recipientSocketId: targetSocketId,
    });
    onAddToast(`Requested mute for ${username}`, 'info');
  };

  const handleKickParticipant = (targetSocketId: string, username: string) => {
    if (!isHost) return;
    if (window.confirm(`Are you sure you want to remove ${username} from the meeting?`)) {
      socket.emit('kick-participant', { targetSocketId });
      onAddToast(`Removed ${username} from room`, 'info');
    }
  };

  return (
    <div className="flex flex-col h-full bg-dark-800 border border-slate-800 rounded-2xl overflow-hidden glass">
      {/* Title */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-dark-800/60">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-400" />
          <span className="font-bold text-white text-sm">Participants ({participants.length + 1})</span>
        </div>

        {/* Copy Link Button */}
        <button
          onClick={handleCopyLink}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold shadow-md transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          Invite
        </button>
      </div>

      {/* Host Control Actions */}
      {isHost && (
        <div className="p-3 border-b border-slate-800/60 bg-slate-900/30 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Host Controls</span>
          <button
            onClick={handleToggleRoomLock}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              isLocked
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
            }`}
          >
            {isLocked ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                Locked
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5" />
                Unlocked
              </>
            )}
          </button>
        </div>
      )}

      {/* Participants List */}
      <div className="flex-grow overflow-y-auto p-4 space-y-3">
        {/* Render Local User Details */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/25 border border-slate-800/40">
          <div className="flex items-center gap-3">
            <img
              src={user?.avatar || 'https://ui-avatars.com/api/?name=Me'}
              alt="Avatar"
              className="w-8 h-8 rounded-full border border-blue-500/30"
            />
            <div>
              <div className="text-xs font-bold text-slate-100 flex items-center gap-1">
                <span>{user?.name} (You)</span>
                {isHost && <Shield className="w-3.5 h-3.5 text-blue-400 fill-blue-500/10" />}
              </div>
              <div className="text-[9px] text-slate-400 font-semibold mt-0.5">Presenter</div>
            </div>
          </div>
        </div>

        {/* Render Remote Participants */}
        {participants.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 font-medium">
            Waiting for collaborators to join...
          </div>
        ) : (
          participants.map((peer) => (
            <div
              key={peer.socketId}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/40 border border-slate-800/60 hover:bg-slate-800/60 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 pr-1">
                <img
                  src={peer.avatar}
                  alt={peer.username}
                  className="w-8 h-8 rounded-full border border-slate-700 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-200 flex items-center gap-1 truncate" title={peer.username}>
                    <span>{peer.username}</span>
                    {peer.role === 'host' && <Shield className="w-3.5 h-3.5 text-blue-400" />}
                  </div>
                  <div className="text-[9px] text-slate-400 font-semibold mt-0.5 capitalize">{peer.role}</div>
                </div>
              </div>

              {/* Status Icons & Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                {/* Media states */}
                <div className="flex items-center gap-1 p-1 bg-slate-900/40 rounded-lg border border-slate-700/20">
                  {peer.handRaised && <Hand className="w-3.5 h-3.5 text-amber-400 fill-amber-500/10 shrink-0" />}
                  {peer.audioEnabled ? (
                    <Mic className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  ) : (
                    <MicOff className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  )}
                  {peer.videoEnabled ? (
                    <VideoIcon className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  ) : (
                    <VideoOff className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  )}
                </div>

                {/* Host Actions for Remote Participant */}
                {isHost && peer.role !== 'host' && (
                  <div className="flex items-center gap-1">
                    {/* Host Mute request */}
                    {peer.audioEnabled && (
                      <button
                        onClick={() => handleMuteParticipant(peer.socketId, peer.username)}
                        title="Mute Microphones"
                        className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors"
                      >
                        <VolumeX className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Host Kick Action */}
                    <button
                      onClick={() => handleKickParticipant(peer.socketId, peer.username)}
                      title="Kick Participant"
                      className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors"
                    >
                      <UserX className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default ParticipantsPanel;
