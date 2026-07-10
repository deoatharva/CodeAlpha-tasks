import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface Participant {
  socketId: string;
  userId: string;
  username: string;
  avatar: string;
  role: 'host' | 'participant';
  audioEnabled: boolean;
  videoEnabled: boolean;
  handRaised: boolean;
}

interface MeetingState {
  roomId: string | null;
  title: string | null;
  hostId: string | null;
  isHost: boolean;
  isLocked: boolean;
  localAudioEnabled: boolean;
  localVideoEnabled: boolean;
  localScreenShareEnabled: boolean;
  activeSpeakerSocketId: string | null;
  participants: Participant[];
  joinError: string | null;
}

const initialState: MeetingState = {
  roomId: null,
  title: null,
  hostId: null,
  isHost: false,
  isLocked: false,
  localAudioEnabled: true,
  localVideoEnabled: true,
  localScreenShareEnabled: false,
  activeSpeakerSocketId: null,
  participants: [],
  joinError: null,
};

const meetingSlice = createSlice({
  name: 'meeting',
  initialState,
  reducers: {
    setMeetingInfo: (
      state,
      action: PayloadAction<{ roomId: string; title: string; hostId: string; isHost: boolean; isLocked: boolean }>
    ) => {
      state.roomId = action.payload.roomId;
      state.title = action.payload.title;
      state.hostId = action.payload.hostId;
      state.isHost = action.payload.isHost;
      state.isLocked = action.payload.isLocked;
      state.joinError = null;
    },
    setRoomLock: (state, action: PayloadAction<boolean>) => {
      state.isLocked = action.payload;
    },
    setLocalAudio: (state, action: PayloadAction<boolean>) => {
      state.localAudioEnabled = action.payload;
    },
    setLocalVideo: (state, action: PayloadAction<boolean>) => {
      state.localVideoEnabled = action.payload;
    },
    setLocalScreenShare: (state, action: PayloadAction<boolean>) => {
      state.localScreenShareEnabled = action.payload;
    },
    setActiveSpeaker: (state, action: PayloadAction<string | null>) => {
      state.activeSpeakerSocketId = action.payload;
    },
    setParticipants: (state, action: PayloadAction<Participant[]>) => {
      state.participants = action.payload;
    },
    addParticipant: (state, action: PayloadAction<Participant>) => {
      if (!state.participants.some((p) => p.socketId === action.payload.socketId)) {
        state.participants.push(action.payload);
      }
    },
    removeParticipant: (state, action: PayloadAction<string>) => {
      state.participants = state.participants.filter((p) => p.socketId !== action.payload);
    },
    updateParticipantMedia: (
      state,
      action: PayloadAction<{ socketId: string; type: 'audio' | 'video'; enabled: boolean }>
    ) => {
      const { socketId, type, enabled } = action.payload;
      const participant = state.participants.find((p) => p.socketId === socketId);
      if (participant) {
        if (type === 'audio') {
          participant.audioEnabled = enabled;
        } else if (type === 'video') {
          participant.videoEnabled = enabled;
        }
      }
    },
    updateParticipantHand: (state, action: PayloadAction<{ socketId: string; raised: boolean }>) => {
      const { socketId, raised } = action.payload;
      const participant = state.participants.find((p) => p.socketId === socketId);
      if (participant) {
        participant.handRaised = raised;
      }
    },
    setJoinError: (state, action: PayloadAction<string | null>) => {
      state.joinError = action.payload;
    },
    resetMeeting: () => {
      return initialState;
    },
  },
});

export const {
  setMeetingInfo,
  setRoomLock,
  setLocalAudio,
  setLocalVideo,
  setLocalScreenShare,
  setActiveSpeaker,
  setParticipants,
  addParticipant,
  removeParticipant,
  updateParticipantMedia,
  updateParticipantHand,
  setJoinError,
  resetMeeting,
} = meetingSlice.actions;

export default meetingSlice.reducer;
