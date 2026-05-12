import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '../common/guards/ws-jwt.guard';
import { MessageService } from './message.service';

interface ConnectedUser {
    socketId: string;
    userId: number;
    lastHeartbeat: Date;
}

@WebSocketGateway({
    cors: {
        origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'],
        credentials: true,
    },
    namespace: '/chat',
    pingInterval: 10000,
    pingTimeout: 5000,
})
export class MessageGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server | null = null;

    private connectedUsers: Map<number, ConnectedUser> = new Map();
    private readonly heartbeatInterval = 30000;

    constructor(private readonly messageService: MessageService) {
        setInterval(() => this.cleanupStaleConnections(), this.heartbeatInterval);
    }

    async handleConnection(client: Socket) {
        try {
            const token = client.handshake.auth.token;
            if (!token) {
                client.disconnect();
                return;
            }

            const jwt = require('jsonwebtoken');
            const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
            const userId = decoded.sub;

            if (!userId) {
                client.disconnect();
                return;
            }

            // Remove existing connection
            const existing = this.connectedUsers.get(userId);
            if (existing && this.server) {
                const oldSocket = this.server.sockets.sockets.get(existing.socketId);
                if (oldSocket) oldSocket.disconnect();
            }

            this.connectedUsers.set(userId, {
                socketId: client.id,
                userId,
                lastHeartbeat: new Date(),
            });

            client.data.userId = userId;
            client.join(`user_${userId}`);
            console.log(`✅ User ${userId} connected. Total: ${this.connectedUsers.size}`);

            // Broadcast online users
            this.broadcastOnlineUsers();

            // Send initial unread count
            const unreadCount = await this.messageService.getUnreadCount(userId);
            client.emit('unreadCount', { count: unreadCount });

        } catch (error: any) {
            console.error('Connection error:', error.message);
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        const userId = client.data.userId;
        if (userId) {
            this.connectedUsers.delete(userId);
            console.log(`❌ User ${userId} disconnected. Total: ${this.connectedUsers.size}`);
            this.broadcastOnlineUsers();
        }
    }

    private broadcastOnlineUsers() {
        if (this.server) {
            const onlineUserIds = Array.from(this.connectedUsers.keys());
            this.server.emit('onlineUsers', onlineUserIds);
        }
    }

    private cleanupStaleConnections() {
        const now = new Date();
        const staleTimeout = 60000;

        this.connectedUsers.forEach((user, userId) => {
            if (now.getTime() - user.lastHeartbeat.getTime() > staleTimeout) {
                this.connectedUsers.delete(userId);
                console.log(`🧹 Cleaned stale connection for user ${userId}`);
            }
        });
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('sendMessage')
    async handleSendMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { receiverId: number; content: string; tempId: string }
    ) {
        const senderId = client.data.userId;
        const { receiverId, content, tempId } = data;

        try {
            // Save to database
            const message = await this.messageService.sendMessage(senderId, receiverId, content);

            // Emit to receiver (real-time)
            if (this.server) {
                this.server.to(`user_${receiverId}`).emit('newMessage', {
                    message,
                    conversationId: message.conversationId,
                });

                // Emit back to sender (confirmation)
                client.emit('messageSent', {
                    success: true,
                    message,
                    tempId,
                });

                // Update unread count for receiver
                const unreadCount = await this.messageService.getUnreadCount(receiverId);
                this.server.to(`user_${receiverId}`).emit('unreadCount', { count: unreadCount });

                // Update conversation lists for both users
                const senderConvs = await this.messageService.getUserConversations(senderId);
                const receiverConvs = await this.messageService.getUserConversations(receiverId);
                
                this.server.to(`user_${senderId}`).emit('conversationsUpdate', { conversations: senderConvs });
                this.server.to(`user_${receiverId}`).emit('conversationsUpdate', { conversations: receiverConvs });
            }

            return { success: true };

        } catch (error: any) {
            console.error('Send message error:', error.message);
            client.emit('messageError', { tempId, error: error.message });
            return { success: false, error: error.message };
        }
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('markAsRead')
    async handleMarkAsRead(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { conversationId: number }
    ) {
        const userId = client.data.userId;
        const updatedCount = await this.messageService.markAsRead(data.conversationId, userId);

        if (updatedCount > 0 && this.server) {
            // Notify the other user that messages were read
            const conversation = await this.messageService.getConversationById(data.conversationId);
            if (conversation) {
                const otherUserId = conversation.user1Id === userId ? conversation.user2Id : conversation.user1Id;
                this.server.to(`user_${otherUserId}`).emit('messagesRead', {
                    conversationId: data.conversationId,
                    userId,
                });
            }

            const unreadCount = await this.messageService.getUnreadCount(userId);
            client.emit('unreadCount', { count: unreadCount });
        }
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('typing')
    async handleTyping(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { receiverId: number; isTyping: boolean }
    ) {
        if (this.server) {
            this.server.to(`user_${data.receiverId}`).emit('userTyping', {
                userId: client.data.userId,
                isTyping: data.isTyping,
            });
        }
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('ping')
    handlePing(@ConnectedSocket() client: Socket) {
        const userId = client.data.userId;
        const user = this.connectedUsers.get(userId);
        if (user) {
            user.lastHeartbeat = new Date();
            client.emit('pong');
        }
    }
}