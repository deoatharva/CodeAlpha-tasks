import api from './api';

export const createMeeting = async (title: string, passcode?: string) => {
  const response = await api.post('/meetings/create', { title, passcode });
  return response.data;
};

export const joinMeeting = async (roomId: string, passcode?: string) => {
  const response = await api.post('/meetings/join', { roomId, passcode });
  return response.data;
};

export const getMeetingHistory = async () => {
  const response = await api.get('/meetings/history');
  return response.data;
};
