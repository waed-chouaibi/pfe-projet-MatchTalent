// frontend/src/hooks/useSocket.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from "@/context/AuthContext";

let socket = null;

export const useSocket = () => {
  const { token, user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const listenersRef = useRef(new Map());

  useEffect(() => {
    if (!token || !user?.id) return;

    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';
    
    if (!socket) {
      socket = io(`${SOCKET_URL}/messages`, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });
    }

    const onConnect = () => {
      console.log('✅ Socket connected');
      setIsConnected(true);
    };

    const onDisconnect = () => {
      console.log('❌ Socket disconnected');
      setIsConnected(false);
    };

    const onOnlineUsers = (users) => {
      setOnlineUsers(new Set(users));
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('onlineUsers', onOnlineUsers);

    if (socket.connected) {
      setIsConnected(true);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('onlineUsers', onOnlineUsers);
    };
  }, [token, user?.id]);

  const emit = useCallback((event, data) => {
    if (socket?.connected) {
      socket.emit(event, data);
      return true;
    }
    return false;
  }, []);

  const on = useCallback((event, handler) => {
    if (!listenersRef.current.has(event)) {
      listenersRef.current.set(event, new Set());
    }
    listenersRef.current.get(event).add(handler);
    socket?.on(event, handler);
  }, []);

  const off = useCallback((event, handler) => {
    if (listenersRef.current.has(event)) {
      listenersRef.current.get(event).delete(handler);
    }
    socket?.off(event, handler);
  }, []);

  return { isConnected, onlineUsers, emit, on, off };
};

export default useSocket;