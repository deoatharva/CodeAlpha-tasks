import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

const SOCKET_SERVER_URL = 'http://localhost:5000'; // Match backend port

let socketInstance: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socketInstance) {
    const token = localStorage.getItem('token');
    socketInstance = io(SOCKET_SERVER_URL, {
      auth: { token },
      autoConnect: false,
      transports: ['websocket'],
    });
  }
  return socketInstance;
};

export const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    // Attach authentication header/token dynamically if it exists
    if (token) {
      socket.auth = { token };
    }

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      // In a SPA, we might want to keep the socket connected
      // but if the hook is completely destroyed or user logs out, disconnect
    };
  }, [token]);

  return socketRef.current || getSocket();
};
