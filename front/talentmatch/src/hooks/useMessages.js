// hooks/useMessages.js
import { useState, useCallback, useRef, useEffect } from 'react';
import API from '@/services/api';
import { toast } from 'sonner';

export const useMessages = (selectedChat, userId, socketEmit, socketOn, socketOff) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const messagesEndRef = useRef(null);
  const autoScrollRef = useRef(true);
  const prevMessagesLengthRef = useRef(0);

  const scrollToBottom = useCallback((behavior = 'smooth') => {
    if (autoScrollRef.current) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior });
      }, 100);
    }
  }, []);

  const handleScroll = useCallback((e) => {
    const target = e.target;
    const { scrollTop, scrollHeight, clientHeight } = target;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    autoScrollRef.current = isNearBottom;
  }, []);

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;
    setLoading(true);
    try {
      const response = await API.GetMessages(conversationId);
      // Handle different response structures
      const newMessages = response.data?.data || response.data || response || [];
      setMessages(newMessages);
      prevMessagesLengthRef.current = newMessages.length;
      scrollToBottom('auto');
    } catch (error) {
      console.error('Error loading messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [scrollToBottom]);

  const sendMessage = useCallback(async (content, conversationId) => {
    if (!content.trim() || !conversationId || sending) return null;

    const tempId = `temp-${Date.now()}`;
    const tempMessage = {
      id: tempId,
      contenu: content.trim(),
      dateEnvoi: new Date().toISOString(),
      expediteur: { id: userId, nom: 'You', prenom: '' },
      lu: false,
      isTemp: true,
    };

    // Optimistic update
    setMessages(prev => [...prev, tempMessage]);
    setSending(true);
    scrollToBottom();

    try {
      console.log('Sending message:', { conversationId, content: content.trim() });
      const response = await API.SendMessage(conversationId, content.trim());
      console.log('Send message response:', response);
      
      const realMessage = response.data?.data || response.data || response;
      
      // Replace temp message with real message
      setMessages(prev => prev.map(msg => msg.id === tempId ? realMessage : msg));
      
      // Emit via socket
      if (socketEmit) {
        socketEmit('sendMessage', { conversationId, content: content.trim() });
      }
      
      return realMessage;
    } catch (error) {
      console.error('Error sending message:', error);
      console.error('Error details:', error.response?.data);
      // Remove temp message on error
      setMessages(prev => prev.filter(msg => msg.id !== tempId));
      toast.error(error.response?.data?.error || error.message || 'Failed to send message');
      return null;
    } finally {
      setSending(false);
    }
  }, [userId, sending, scrollToBottom, socketEmit]);

  const markAsRead = useCallback(async (conversationId) => {
    if (!conversationId) return;
    try {
      await API.MarkMessagesAsRead(conversationId);
      if (socketEmit) {
        socketEmit('markAsRead', { conversationId });
      }
      setMessages(prev => prev.map(msg => 
        msg.expediteur?.id !== userId ? { ...msg, lu: true } : msg
      ));
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  }, [userId, socketEmit]);

  // Load messages when conversation changes
  useEffect(() => {
    if (!selectedChat?.id) return;
    loadMessages(selectedChat.id);
    markAsRead(selectedChat.id);
  }, [selectedChat?.id, loadMessages, markAsRead]);

  // Socket event handlers
  useEffect(() => {
    if (!socketOn || !socketOff) return;

    const handleNewMessage = (data) => {
      console.log('New message received:', data);
      const { message, conversationId } = data;
      if (selectedChat?.id === conversationId) {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
        markAsRead(conversationId);
      } else if (selectedChat) {
        toast.info(`New message from ${message.expediteur?.prenom || 'Someone'}`);
      }
    };

    const handleUserTyping = (data) => {
      const { conversationId, userId: typingUserId, isTyping } = data;
      if (selectedChat?.id === conversationId && typingUserId !== userId) {
        setTypingUser(isTyping ? typingUserId : null);
      }
    };

    const handleMessagesRead = (data) => {
      const { conversationId, userId: readerId } = data;
      if (selectedChat?.id === conversationId && readerId !== userId) {
        setMessages(prev => prev.map(msg => 
          msg.expediteur?.id === userId ? { ...msg, lu: true } : msg
        ));
      }
    };

    socketOn('newMessage', handleNewMessage);
    socketOn('userTyping', handleUserTyping);
    socketOn('messagesRead', handleMessagesRead);

    return () => {
      socketOff('newMessage', handleNewMessage);
      socketOff('userTyping', handleUserTyping);
      socketOff('messagesRead', handleMessagesRead);
    };
  }, [selectedChat?.id, userId, socketOn, socketOff, scrollToBottom, markAsRead]);

  return {
    messages,
    loading,
    sending,
    typingUser,
    sendMessage,
    markAsRead,
    messagesEndRef,
    handleScroll,
  };
};

export default useMessages;