import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import { setLocalAudio, setLocalVideo, setLocalScreenShare, resetMeeting, setRoomLock } from '../redux/slices/meetingSlice';
import { useSocket } from '../hooks/useSocket';
import { useWebRTC } from '../hooks/useWebRTC';
import { VideoGrid } from '../components/VideoGrid';
import { ControlBar } from '../components/ControlBar';
import { ChatSidebar } from '../components/ChatSidebar';
import { WhiteboardPanel } from '../components/WhiteboardPanel';
import { FileSharePanel } from '../components/FileSharePanel';
import { ParticipantsPanel } from '../components/ParticipantsPanel';
import { Toast, useToast } from '../components/Shared/Toast';

export const MeetingRoom: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const socket = useSocket();

  const localAudioEnabled = useSelector((state: RootState) => state.meeting.localAudioEnabled);
  const localVideoEnabled = useSelector((state: RootState) => state.meeting.localVideoEnabled);
  const localScreenShareEnabled = useSelector((state: RootState) => state.meeting.localScreenShareEnabled);

  // Layout states
  const [activeSidebar, setActiveSidebar] = useState<'chat' | 'files' | 'participants' | 'none'>('none');
  const [whiteboardOpen, setWhiteboardOpen] = useState<boolean>(false);
  const [handRaised, setHandRaised] = useState(false);

  // Toast notifications
  const { toasts, addToast, removeToast } = useToast();

  // Initialize WebRTC full-mesh peer connection hook
  const {
    localStream,
    remoteStreams,
    toggleLocalAudio,
    toggleLocalVideo,
    startScreenShare,
    stopScreenShare,
  } = useWebRTC(roomId || '');

  // Setup Admin / Control socket events
  useEffect(() => {
    if (!socket || !roomId) return;

    socket.on('error-msg', (msg: string) => {
      addToast(msg, 'error');
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
    });

    // Handle room lock broadcast
    socket.on('room-lock-changed', ({ locked }: { locked: boolean }) => {
      dispatch(setRoomLock(locked));
      addToast(locked ? 'The host locked this meeting room.' : 'The host unlocked this meeting room.', 'info');
    });

    // Handle administrative actions: /mute command
    socket.on('receive-message', (msg: any) => {
      if (msg.isPrivate && msg.text === '/mute') {
        // Mute local microphone track
        toggleLocalAudio(false);
        dispatch(setLocalAudio(false));
        addToast('The host muted your microphone.', 'info');
      }
    });

    // Handle administrative actions: kick participant
    socket.on('kicked', () => {
      alert('You have been removed from the meeting by the host.');
      navigate('/dashboard');
    });

    socket.on('join-success', ({ role }: { role: string }) => {
      addToast(`Joined meeting room as ${role}`, 'success');
    });

    socket.on('user-joined', ({ username }: { username: string }) => {
      addToast(`${username} joined the meeting`, 'info');
    });

    socket.on('user-left', ({ username }: { username: string }) => {
      addToast(`${username} left the meeting`, 'info');
    });

    socket.on('share-screen', ({ username }: { username: string }) => {
      addToast(`${username} started screen sharing`, 'info');
    });

    socket.on('stop-screen-share', () => {
      // Handled internally in WebRTC tracks
    });

    return () => {
      socket.off('error-msg');
      socket.off('room-lock-changed');
      socket.off('kicked');
      socket.off('join-success');
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('share-screen');
      socket.off('stop-screen-share');
      dispatch(resetMeeting());
    };
  }, [socket, roomId, dispatch, navigate]);

  const handleToggleAudio = () => {
    const newState = !localAudioEnabled;
    toggleLocalAudio(newState);
    dispatch(setLocalAudio(newState));
  };

  const handleToggleVideo = () => {
    const newState = !localVideoEnabled;
    toggleLocalVideo(newState);
    dispatch(setLocalVideo(newState));
  };

  const handleToggleScreenShare = async () => {
    if (localScreenShareEnabled) {
      stopScreenShare();
      dispatch(setLocalScreenShare(false));
    } else {
      const success = await startScreenShare();
      if (success) {
        dispatch(setLocalScreenShare(true));
      } else {
        addToast('Failed to acquire screen share stream.', 'error');
      }
    }
  };

  const handleToggleHand = () => {
    const nextHandState = !handRaised;
    setHandRaised(nextHandState);
    socket.emit('raise-hand', { raised: nextHandState });
  };

  const handleToggleSidebar = (sidebar: 'chat' | 'files' | 'participants') => {
    setActiveSidebar((prev) => (prev === sidebar ? 'none' : sidebar));
  };

  const handleLeaveMeeting = () => {
    if (window.confirm('Are you sure you want to leave the meeting?')) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="h-screen w-screen bg-dark-900 text-slate-100 flex flex-col p-4 overflow-hidden relative select-none">
      {/* Floating Toast Notification Containers */}
      <div className="absolute top-6 right-6 flex flex-col gap-3 z-50 pointer-events-none max-w-sm w-full">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast id={t.id} message={t.message} type={t.type} onClose={removeToast} />
          </div>
        ))}
      </div>

      {/* Main Workspace split */}
      <div className="flex-grow flex gap-4 min-h-0 mb-4 items-stretch">
        {/* Left Side: Media Video Grid / Whiteboard Canvas */}
        <div className="flex-grow flex flex-col min-w-0 gap-4">
          {whiteboardOpen ? (
            /* Split layout: Mini Video bar on top + Wide Canvas below */
            <div className="flex-grow flex flex-col gap-4 min-h-0">
              <div className="h-[140px] shrink-0 overflow-x-auto">
                <VideoGrid localStream={localStream} remoteStreams={remoteStreams} />
              </div>
              <div className="flex-grow min-h-0">
                <WhiteboardPanel roomId={roomId || ''} />
              </div>
            </div>
          ) : (
            /* Full-screen grid when board is closed */
            <div className="flex-grow min-h-0 overflow-y-auto">
              <VideoGrid localStream={localStream} remoteStreams={remoteStreams} />
            </div>
          )}
        </div>

        {/* Right Side: Sidebar Panels (Collapsible) */}
        {activeSidebar !== 'none' && (
          <div className="w-[320px] sm:w-[360px] shrink-0 h-full flex flex-col">
            {activeSidebar === 'chat' && <ChatSidebar />}
            {activeSidebar === 'files' && (
              <FileSharePanel roomId={roomId || ''} onAddToast={addToast} />
            )}
            {activeSidebar === 'participants' && (
              <ParticipantsPanel roomId={roomId || ''} onAddToast={addToast} />
            )}
          </div>
        )}
      </div>

      {/* Bottom Control Bar */}
      <div className="shrink-0">
        <ControlBar
          audioEnabled={localAudioEnabled}
          onToggleAudio={handleToggleAudio}
          videoEnabled={localVideoEnabled}
          onToggleVideo={handleToggleVideo}
          screenShareEnabled={localScreenShareEnabled}
          onToggleScreenShare={handleToggleScreenShare}
          handRaised={handRaised}
          onToggleHand={handleToggleHand}
          activeSidebar={activeSidebar}
          onToggleSidebar={handleToggleSidebar}
          whiteboardOpen={whiteboardOpen}
          onToggleWhiteboard={() => setWhiteboardOpen(!whiteboardOpen)}
          onLeaveMeeting={handleLeaveMeeting}
        />
      </div>
    </div>
  );
};
export default MeetingRoom;
