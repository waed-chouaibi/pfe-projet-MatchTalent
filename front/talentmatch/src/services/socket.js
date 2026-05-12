import { io } from 'socket.io-client';

class SocketService {
    constructor() {
        this.socket = null;
        this.isConnecting = false;
        this.listeners = new Map();
        this.messageQueue = [];
    }

    connect(token) {
        if (this.socket?.connected || this.isConnecting) {
            return this.socket;
        }

        this.isConnecting = true;

        const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

        this.socket = io(`${SOCKET_URL}/chat`, {
            auth: { token },
            transports: ['websocket'],
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            randomizationFactor: 0.5,
        });

        this.socket.on('connect', () => {
            console.log('✅ Socket connected');
            this.isConnecting = false;
            this.flushMessageQueue();
        });

        this.socket.on('disconnect', (reason) => {
            console.log('❌ Socket disconnected:', reason);
        });

        this.socket.on('connect_error', (error) => {
            console.error('❌ Socket error:', error.message);
            this.isConnecting = false;
        });

        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.removeAllListeners();
            this.socket.disconnect();
            this.socket = null;
            this.listeners.clear();
            this.messageQueue = [];
        }
    }

    on(event, callback) {
        if (!this.socket) return;
        // Remove previous listener to prevent duplicates
        this.socket.off(event);
        this.socket.on(event, callback);
    }

    off(event) {
        if (!this.socket) return;
        this.socket.off(event);
    }

    emit(event, data) {
        if (!this.socket?.connected) {
            console.warn('Socket not connected, queueing message');
            this.messageQueue.push({ event, data });
            return false;
        }
        this.socket.emit(event, data);
        return true;
    }

    flushMessageQueue() {
        while (this.messageQueue.length > 0) {
            const { event, data } = this.messageQueue.shift();
            this.emit(event, data);
        }
    }

    isConnected() {
        return this.socket?.connected || false;
    }

    getSocketId() {
        return this.socket?.id || null;
    }
}

export default new SocketService();