// src/services/chatService.js
import axiosContext from './axiosContext';
import socketService from './socket';

class ChatService {
    constructor() {
        this.messageHandlers = new Map();
        this.notificationHandlers = new Map();
        this.unreadCountHandlers = new Map();
    }

    // API Calls
    async sendMessage(data) {
        return axiosContext.post('/messages', data);
    }

    async getConversation(userId) {
        return axiosContext.get(`/messages/conversation/${userId}`);
    }

    async getUserConversations() {
        return axiosContext.get('/messages/conversations');
    }

    async getUnreadCount() {
        return axiosContext.get('/messages/unread/count');
    }

    async markAsRead(conversationId) {
        return axiosContext.patch(`/messages/conversation/${conversationId}/read`);
    }

    // Socket Events
    connect(token) {
        socketService.connect(token);
        this.setupListeners();
    }

    setupListeners() {
        socketService.on('newMessage', (data) => {
            this.messageHandlers.forEach(handler => handler(data));
        });

        socketService.on('newNotification', (data) => {
            this.notificationHandlers.forEach(handler => handler(data));
        });

        socketService.on('unreadCount', (data) => {
            this.unreadCountHandlers.forEach(handler => handler(data));
        });
    }

    emitSendMessage(data) {
        socketService.emit('sendMessage', data);
    }

    onNewMessage(handler) {
        const id = Date.now();
        this.messageHandlers.set(id, handler);
        return () => this.messageHandlers.delete(id);
    }

    onNewNotification(handler) {
        const id = Date.now();
        this.notificationHandlers.set(id, handler);
        return () => this.notificationHandlers.delete(id);
    }

    onUnreadCount(handler) {
        const id = Date.now();
        this.unreadCountHandlers.set(id, handler);
        return () => this.unreadCountHandlers.delete(id);
    }

    disconnect() {
        socketService.disconnect();
        this.messageHandlers.clear();
        this.notificationHandlers.clear();
        this.unreadCountHandlers.clear();
    }
}

export default new ChatService();