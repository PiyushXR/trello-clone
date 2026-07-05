import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { getAccessToken } from '../api/axiosInstance';
import { useToast } from './ToastContext';
import { NOTIFICATION_TYPES, SOCKET_EVENTS } from '../utils/constants';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setIsConnected(false);
      }
      return undefined;
    }

    const socket = io(SOCKET_URL, {
      auth: { token: getAccessToken() },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    socket.on(SOCKET_EVENTS.NOTIFICATION_NEW, (notification) => {
      setNotifications((prev) => [notification, ...prev]);

      if (notification.type === NOTIFICATION_TYPES.TASK_ASSIGNED) {
        toast.info(notification.message);
      } else {
        toast.info(notification.message);
      }
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?._id]);

  const joinBoard = (boardId) => {
    socketRef.current?.emit(SOCKET_EVENTS.JOIN_BOARD, boardId);
  };

  const leaveBoard = (boardId) => {
    socketRef.current?.emit(SOCKET_EVENTS.LEAVE_BOARD, boardId);
  };

  const value = {
    socket: socketRef.current,
    isConnected,
    joinBoard,
    leaveBoard,
    notifications,
    setNotifications,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used within a SocketProvider');
  return context;
};
