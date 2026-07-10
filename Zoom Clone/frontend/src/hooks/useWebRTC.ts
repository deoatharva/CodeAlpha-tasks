import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getSocket } from './useSocket';
import type { RootState } from '../redux/store';
import {
  addParticipant,
  removeParticipant,
  updateParticipantMedia,
  updateParticipantHand,
} from '../redux/slices/meetingSlice';


// Configuration for WebRTC Connection (Free public STUN servers)
const rtcConfig: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

export const useWebRTC = (roomId: string) => {
  const dispatch = useDispatch();
  const socket = getSocket();
  const user = useSelector((state: RootState) => state.auth.user);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<{ [socketId: string]: MediaStream }>({});

  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<{ [socketId: string]: RTCPeerConnection }>({});
  const screenStreamRef = useRef<MediaStream | null>(null);

  // 1. Initialize Local Stream
  const initLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setLocalStream(stream);
      localStreamRef.current = stream;
      return stream;
    } catch (err) {
      console.error('Error accessing media devices:', err);
      // Fallback: try audio only if camera is blocked/not available
      try {
        const audioOnlyStream = await navigator.mediaDevices.getUserMedia({
          video: false,
          audio: true,
        });
        setLocalStream(audioOnlyStream);
        localStreamRef.current = audioOnlyStream;
        return audioOnlyStream;
      } catch (audioErr) {
        console.error('Audio media devices also blocked:', audioErr);
        return null;
      }
    }
  };

  // 2. Create Peer Connection helper
  const createPeerConnection = (targetSocketId: string, currentLocalStream: MediaStream) => {
    if (peersRef.current[targetSocketId]) {
      return peersRef.current[targetSocketId];
    }

    const pc = new RTCPeerConnection(rtcConfig);
    peersRef.current[targetSocketId] = pc;

    // Send local tracks
    currentLocalStream.getTracks().forEach((track) => {
      pc.addTrack(track, currentLocalStream);
    });

    // Handle incoming remote tracks
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setRemoteStreams((prev) => ({
        ...prev,
        [targetSocketId]: remoteStream,
      }));
    };

    // Handle ICE Candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('relay-signal', {
          targetSocketId,
          signalData: {
            type: 'candidate',
            candidate: event.candidate,
          },
        });
      }
    };

    return pc;
  };

  // 3. Main signaling orchestration
  useEffect(() => {
    if (!roomId || !user) return;

    let localMediaStream: MediaStream | null = null;

    const startSession = async () => {
      localMediaStream = await initLocalStream();
      if (!localMediaStream) return;

      // Join the Socket.io room
      socket.emit('join-room', {
        roomId,
        userId: user._id,
        username: user.name,
        audioEnabled: localMediaStream.getAudioTracks()[0]?.enabled ?? false,
        videoEnabled: localMediaStream.getVideoTracks()[0]?.enabled ?? false,
      });
    };

    startSession();

    // SOCKET LISTENERS

    // Triggered when current user joins and receives a list of existing peers
    socket.on('active-users', async (users: any[]) => {
      const currentStream = localStreamRef.current;
      if (!currentStream) return;

      for (const peerUser of users) {
        // Build participant model for Redux
        dispatch(addParticipant(peerUser));

        // Create PeerConnection to call this existing peer
        const pc = createPeerConnection(peerUser.socketId, currentStream);

        try {
          // Create offer
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);

          // Relay offer
          socket.emit('relay-signal', {
            targetSocketId: peerUser.socketId,
            signalData: {
              type: 'offer',
              sdp: pc.localDescription,
            },
          });
        } catch (err) {
          console.error('Error creating WebRTC offer:', err);
        }
      }
    });

    // Triggered when a NEW user joins the room
    socket.on('user-joined', ({ socketId, userId, username, role, audioEnabled, videoEnabled }) => {
      // Add peer user to list of participants in Redux
      dispatch(addParticipant({
        socketId,
        userId,
        username,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=3B82F6&color=FFF`,
        role,
        audioEnabled,
        videoEnabled,
        handRaised: false,
      }));
      console.log(`WebRTC: Participant ${username} joined`);
    });

    // Handle relayed WebRTC signals (Offers, Answers, ICE candidates)
    socket.on('relay-signal', async ({ senderSocketId, signalData }) => {
      const currentStream = localStreamRef.current;
      if (!currentStream) return;

      const pc = createPeerConnection(senderSocketId, currentStream);

      try {
        if (signalData.type === 'offer') {
          // Set remote offer
          await pc.setRemoteDescription(new RTCSessionDescription(signalData.sdp));
          
          // Create answer
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);

          // Relay answer back
          socket.emit('relay-signal', {
            targetSocketId: senderSocketId,
            signalData: {
              type: 'answer',
              sdp: pc.localDescription,
            },
          });
        } else if (signalData.type === 'answer') {
          // Set remote answer
          await pc.setRemoteDescription(new RTCSessionDescription(signalData.sdp));
        } else if (signalData.type === 'candidate') {
          // Add remote ICE candidate
          if (pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(signalData.candidate));
          }
        }
      } catch (err) {
        console.error('Error handling WebRTC relayed signal:', err);
      }
    });

    // Audio/Video state toggles from other participants
    socket.on('toggle-audio', ({ socketId, enabled }) => {
      dispatch(updateParticipantMedia({ socketId, type: 'audio', enabled }));
    });

    socket.on('toggle-video', ({ socketId, enabled }) => {
      dispatch(updateParticipantMedia({ socketId, type: 'video', enabled }));
    });

    // Hand raised updates
    socket.on('raise-hand', ({ socketId, raised }) => {
      dispatch(updateParticipantHand({ socketId, raised }));
    });

    // When a participant leaves the meeting
    socket.on('user-left', ({ socketId, username }) => {
      dispatch(removeParticipant(socketId));

      // Close peer connection
      if (peersRef.current[socketId]) {
        peersRef.current[socketId].close();
        delete peersRef.current[socketId];
      }

      // Delete remote stream
      setRemoteStreams((prev) => {
        const copy = { ...prev };
        delete copy[socketId];
        return copy;
      });
      console.log(`WebRTC: User ${username} left, peer connection cleaned`);
    });

    // Cleanup when component unmounts
    return () => {
      socket.off('active-users');
      socket.off('user-joined');
      socket.off('relay-signal');
      socket.off('toggle-audio');
      socket.off('toggle-video');
      socket.off('raise-hand');
      socket.off('user-left');

      // Stop all local media tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop());
      }

      // Close all PeerConnections
      Object.keys(peersRef.current).forEach((socketId) => {
        peersRef.current[socketId].close();
      });
      peersRef.current = {};
      setRemoteStreams({});
    };
  }, [roomId, user]);

  // 4. Local Media Control Actions
  const toggleLocalAudio = (enabled: boolean) => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = enabled;
        socket.emit('toggle-audio', { enabled });
      }
    }
  };

  const toggleLocalVideo = (enabled: boolean) => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = enabled;
        socket.emit('toggle-video', { enabled });
      }
    }
  };

  // 5. Screen Share implementation via track replacement
  const startScreenShare = async (): Promise<boolean> => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      screenStreamRef.current = screenStream;
      const screenTrack = screenStream.getVideoTracks()[0];

      // Replace video track for all active peer connections
      Object.keys(peersRef.current).forEach((socketId) => {
        const pc = peersRef.current[socketId];
        const senders = pc.getSenders();
        const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
        if (videoSender) {
          videoSender.replaceTrack(screenTrack);
        }
      });

      // Broadcast screen share started
      socket.emit('share-screen');

      // Watch for screen sharing stopped from browser UI
      screenTrack.onended = () => {
        stopScreenShare();
      };

      return true;
    } catch (err) {
      console.error('Error starting screen share:', err);
      return false;
    }
  };

  const stopScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }

    const currentStream = localStreamRef.current;
    if (currentStream) {
      const cameraTrack = currentStream.getVideoTracks()[0];
      if (cameraTrack) {
        // Restore camera track for all active peer connections
        Object.keys(peersRef.current).forEach((socketId) => {
          const pc = peersRef.current[socketId];
          const senders = pc.getSenders();
          const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
          if (videoSender) {
            videoSender.replaceTrack(cameraTrack);
          }
        });
      }
    }

    // Broadcast screen share stopped
    socket.emit('stop-screen-share');
  };

  return {
    localStream,
    remoteStreams,
    toggleLocalAudio,
    toggleLocalVideo,
    startScreenShare,
    stopScreenShare,
  };
};
