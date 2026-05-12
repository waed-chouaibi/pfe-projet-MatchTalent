// src/hooks/useChat.js
import { useState, useEffect, useCallback, useRef } from 'react';
import chatService from '../services/chatService';
import { toast } from 'sonner';

export const useChat = (userId, token) => {
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const messagesEndRef = useRef(null);
    const autoScrollRef = useRef(true);

    // Load conversations
    const loadConversations = useCallback(async () => {
        try {
            const response = await chatService.getUserConversations();
            const data = response.data?.data || response.data || [];
            setConversations(data);
        } catch (error) {
            console.error('Error loading conversations:', error);
        }
    }, []);

    // Load messages for selected conversation
    const loadMessages = useCallback(async (otherUserId) => {
        if (!otherUserId) return;
        try {
            const response = await chatService.getConversation(otherUserId);
            const data = response.data?.data || response.data;
            
            if (data) {
                setMessages(data.messages || []);
                // Mark as read
                await chatService.markAsRead(data.id);
                // Update unread count
                loadUnreadCount();
            } else {
                setMessages([]);
            }
        } catch (error) {
            console.error('Error loading messages:', error);
            setMessages([]);
        }
    }, []);

    // Load unread count
    const loadUnreadCount = useCallback(async () => {
        try {
            const response = await chatService.getUnreadCount();
            const count = response.data?.data?.unreadCount || response.data?.unreadCount || 0;
            setUnreadCount(count);
        } catch (error) {
            console.error('Error loading unread count:', error);
        }
    }, []);

    // Send message
    const sendMessage = useCallback(async (content, receiverId, conversationId = null) => {
        if (!content.trim() || !receiverId) return null;

        setSending(true);

        // Optimistic update
        const tempId = `temp-${Date.now()}`;
        const tempMessage = {
            id: tempId,
            content: content.trim(),
            senderId: userId,
            createdAt: new Date().toISOString(),
            isRead: false,
            isTemp: true,
        };

        setMessages(prev => [...prev, tempMessage]);
        scrollToBottom();

        try {
            const response = await chatService.sendMessage({
                receiverId: receiverId,
                content: content.trim(),
                conversationId: conversationId
            });

            const realMessage = response.data?.data || response.data;

            // Replace temp message
            setMessages(prev => prev.map(msg => msg.id === tempId ? realMessage : msg));

            // Refresh conversations list
            await loadConversations();
            await loadUnreadCount();

            // Emit via socket
            chatService.emitSendMessage({
                receiverId: receiverId,
                content: content.trim(),
                conversationId: realMessage.conversationId
            });

            return realMessage;
        } catch (error) {
            console.error('Error sending message:', error);
            setMessages(prev => prev.filter(msg => msg.id !== tempId));
            toast.error(error.response?.data?.error || 'Failed to send message');
            return null;
        } finally {
            setSending(false);
        }
    }, [userId, loadConversations]);

    const selectConversation = useCallback(async (conversation) => {
        setSelectedConversation(conversation);
        await loadMessages(conversation.otherUserId);
        scrollToBottom();
    }, [loadMessages]);

    const scrollToBottom = useCallback(() => {
        if (autoScrollRef.current) {
            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    }, []);

    const handleScroll = useCallback((e) => {
        const { scrollTop, scrollHeight, clientHeight } = e.target;
        autoScrollRef.current = scrollHeight - scrollTop - clientHeight < 100;
    }, []);

    // Socket listeners
    useEffect(() => {
        if (!token) return;

        chatService.connect(token);
        
        const unsubscribeNewMessage = chatService.onNewMessage((data) => {
            const { message, conversationId } = data;
            
            // Update messages if this is the selected conversation
            if (selectedConversation && message.senderId === selectedConversation.otherUserId) {
                setMessages(prev => [...prev, message]);
                scrollToBottom();
                // Mark as read
                chatService.markAsRead(conversationId);
                loadUnreadCount();
            }
            
            // Refresh conversations list
            loadConversations();
            loadUnreadCount();
            
            // Show notification
            if (!selectedConversation || message.senderId !== selectedConversation.otherUserId) {
                toast.info(`New message received`);
            }
        });

        const unsubscribeNotification = chatService.onNewNotification((data) => {
            toast.info(data.message);
        });

        const unsubscribeUnreadCount = chatService.onUnreadCount((data) => {
            setUnreadCount(data.count);
        });

        // Initial load
        loadConversations();
        loadUnreadCount();

        return () => {
            unsubscribeNewMessage();
            unsubscribeNotification();
            unsubscribeUnreadCount();
            chatService.disconnect();
        };
    }, [token, selectedConversation, loadConversations, loadUnreadCount, scrollToBottom]);

    return {
        conversations,
        selectedConversation,
        messages,
        loading,
        sending,
        unreadCount,
        sendMessage,
        selectConversation,
        messagesEndRef,
        handleScroll,
        loadConversations
    };
};