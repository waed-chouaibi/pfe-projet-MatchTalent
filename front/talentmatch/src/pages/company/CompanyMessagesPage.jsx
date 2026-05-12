// src/pages/company/CompanyMessagesPage.jsx - CORRECTED (removed duplicate import)
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from "@/context/AuthContext";
import API from '@/services/api'; // ✅ Keep ONLY this import
import { toast } from 'sonner';
import { Send, MessageSquare, Loader2, Plus, X, Check, CheckCheck, Users, Briefcase } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

// ❌ REMOVED duplicate: import API from "@/services/api";

const CompanyMessagesPage = () => {
    const { user } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [search, setSearch] = useState('');
    const [showNewChatModal, setShowNewChatModal] = useState(false);
    const [receiverEmail, setReceiverEmail] = useState('');
    const [receiverId, setReceiverId] = useState(null);
    const [receiverName, setReceiverName] = useState('');
    const [isCreatingChat, setIsCreatingChat] = useState(false);

    const messagesEndRef = useRef(null);

    const scrollToBottom = useCallback(() => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }, []);

    const loadMessages = useCallback(async (conversationId) => {
        if (!conversationId) return;
        
        try {
            const response = await API.GetMessages(conversationId);
            let messagesData = [];
            
            if (response.data?.data) {
                messagesData = response.data.data;
            } else if (response.data?.messages) {
                messagesData = response.data.messages;
            }
            
            setMessages(messagesData);
            scrollToBottom();
        } catch (error) {
            console.error('Error loading messages:', error);
            setMessages([]);
            toast.error('Failed to load messages');
        }
    }, [scrollToBottom]);

    const loadConversations = useCallback(async () => {
        try {
            const response = await API.GetConversations();
            let data = [];
            if (response.data?.data) {
                data = response.data.data;
            } else if (response.data) {
                data = response.data;
            }
            
            setConversations(data);
            return data;
        } catch (error) {
            console.error('Error loading conversations:', error);
            toast.error('Failed to load conversations');
            return [];
        }
    }, []);

    const loadInitialData = useCallback(async () => {
        setLoading(true);
        try {
            const convData = await loadConversations();
            if (convData && convData.length > 0) {
                setSelectedChat(convData[0]);
                await loadMessages(convData[0].id);
            }
        } catch (error) {
            console.error('Load error:', error);
        } finally {
            setLoading(false);
        }
    }, [loadConversations, loadMessages]);

    const handleSendMessage = useCallback(async () => {
        const content = newMessage.trim();
        if (!content || sending) return;

        let targetReceiverId = receiverId || selectedChat?.otherUserId;

        if (!targetReceiverId) {
            toast.error('Please select a conversation');
            setShowNewChatModal(true);
            return;
        }

        const tempId = `temp-${Date.now()}`;
        const tempMessage = {
            id: tempId,
            content,
            createdAt: new Date().toISOString(),
            conversationId: selectedChat?.id,
            sender: { id: user?.id, name: user?.nomEntreprise || user?.email?.split('@')[0] || 'Company' },
            isTemp: true,
        };

        setMessages(prev => [...prev, tempMessage]);
        setNewMessage('');
        setSending(true);
        scrollToBottom();

        try {
            const response = await API.SendMessage({ receiverId: targetReceiverId, content });
            const realMessage = response.data?.data || response;
            
            setMessages(prev => prev.map(msg => 
                msg.id === tempId ? { ...realMessage, isTemp: false } : msg
            ));
            
            await loadConversations();
            toast.success('Message sent');
        } catch (error) {
            console.error('Send error:', error);
            setMessages(prev => prev.filter(msg => msg.id !== tempId));
            toast.error('Failed to send message');
            setNewMessage(content);
        } finally {
            setSending(false);
        }
    }, [newMessage, sending, selectedChat, receiverId, user, loadConversations, scrollToBottom]);

    const handleSelectChat = useCallback((chat) => {
        if (!chat?.id) return;
        setSelectedChat(chat);
        setReceiverId(null);
        setReceiverName('');
        loadMessages(chat.id);
    }, [loadMessages]);

    const handleStartNewConversation = useCallback(async () => {
        if (!receiverEmail.trim()) {
            toast.error('Please enter an email address');
            return;
        }

        setIsCreatingChat(true);
        try {
            const searchResponse = await API.SearchUserByEmail(receiverEmail.trim());
            const foundUser = searchResponse.data?.data || searchResponse.data;

            if (!foundUser?.id) {
                toast.error('User not found');
                return;
            }

            if (foundUser.id === user?.id) {
                toast.error('You cannot message yourself');
                return;
            }

            setReceiverId(foundUser.id);
            setReceiverName(foundUser.name || foundUser.email);
            setShowNewChatModal(false);
            setReceiverEmail('');
            setSelectedChat(null);
            setMessages([]);
            
            toast.success(`Ready to message ${receiverName || foundUser.email}`);
        } catch (error) {
            console.error('Error starting conversation:', error);
            toast.error('Could not find user');
        } finally {
            setIsCreatingChat(false);
        }
    }, [receiverEmail, user, receiverName]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);

    const formatTime = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (days === 1) return 'Yesterday';
        if (days < 7) return date.toLocaleDateString([], { weekday: 'short' });
        return date.toLocaleDateString();
    };

    const getInitials = (name) => name?.slice(0, 2).toUpperCase() || 'U';

    const filteredConversations = conversations.filter(conv =>
        conv.name?.toLowerCase().includes(search.toLowerCase()) ||
        conv.email?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-200px)]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-180px)] bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
            <div className="flex h-full">
                {/* Conversations Sidebar - Company specific */}
                <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
                    <div className="p-4 border-b border-gray-200 bg-white">
                        <div className="flex gap-2">
                            <Input
                                placeholder="Search candidates, companies..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="flex-1"
                            />
                            <Button
                                size="icon"
                                variant="outline"
                                onClick={() => setShowNewChatModal(true)}
                                title="New message"
                            >
                                <Plus className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {filteredConversations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                <MessageSquare className="w-12 h-12 text-gray-300 mb-3" />
                                <p className="text-gray-500 font-medium">No conversations yet</p>
                                <p className="text-sm text-gray-400 mt-2">Click the + button to start a new conversation with candidates</p>
                                <Button 
                                    onClick={() => setShowNewChatModal(true)}
                                    className="mt-4 bg-gradient-to-r from-primary to-primary/90"
                                >
                                    Start New Conversation
                                </Button>
                            </div>
                        ) : (
                            filteredConversations.map((conv) => (
                                <div
                                    key={conv.id}
                                    onClick={() => handleSelectChat(conv)}
                                    className={`flex items-center gap-3 p-4 cursor-pointer transition-all hover:bg-gray-100 ${
                                        selectedChat?.id === conv.id ? 'bg-primary/5 border-l-4 border-primary' : ''
                                    }`}
                                >
                                    <Avatar>
                                        <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                                            {getInitials(conv.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <p className="font-semibold text-gray-900 truncate">{conv.name}</p>
                                            <p className="text-xs text-gray-400 flex-shrink-0 ml-2">
                                                {formatTime(conv.lastMessageTime)}
                                            </p>
                                        </div>
                                        <p className="text-sm text-gray-500 truncate">
                                            {conv.lastMessage || 'No messages yet'}
                                        </p>
                                    </div>
                                    {conv.unreadCount > 0 && (
                                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                            <span className="text-xs text-white font-bold">{conv.unreadCount}</span>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Area - Company specific styling with professional colors */}
                <div className="flex-1 flex flex-col bg-white">
                    {selectedChat ? (
                        <>
                            <div className="flex items-center justify-between gap-3 p-4 border-b border-gray-200 bg-white">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                                            {getInitials(selectedChat.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold text-gray-900">{selectedChat.name}</p>
                                        <p className="text-xs text-gray-500 flex items-center gap-1">
                                            <Users className="w-3 h-3" />
                                            {selectedChat.email}
                                        </p>
                                    </div>
                                </div>
                                <Badge variant="outline" className="bg-blue-50 text-blue-600">
                                    <Briefcase className="w-3 h-3 mr-1" />
                                    Candidate
                                </Badge>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-white">
                                {messages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center">
                                        <MessageSquare className="w-16 h-16 text-gray-200 mb-4" />
                                        <p className="text-gray-500">No messages yet</p>
                                        <p className="text-sm text-gray-400">Send a message to start the conversation with this candidate</p>
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const isMe = Number(msg.sender?.id) === Number(user?.id);
                                        return (
                                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[70%] ${isMe ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white' : 'bg-gray-100 text-gray-900'} rounded-2xl px-4 py-2`}>
                                                    <p className="text-sm break-words whitespace-pre-wrap">{msg.content}</p>
                                                    <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                        <span className={`text-xs ${isMe ? 'text-blue-100' : 'text-gray-500'}`}>
                                                            {formatTime(msg.createdAt)}
                                                        </span>
                                                        {isMe && msg.isRead && <CheckCheck className="w-3 h-3 text-blue-200" />}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                {sending && (
                                    <div className="flex justify-end">
                                        <div className="bg-gray-200 rounded-2xl px-4 py-2">
                                            <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="p-4 border-t border-gray-200 bg-white">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Type your message to candidate... (Press Enter to send)"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        disabled={sending}
                                        className="flex-1"
                                    />
                                    <Button 
                                        onClick={handleSendMessage}
                                        disabled={sending || !newMessage.trim()}
                                        className="bg-gradient-to-r from-blue-500 to-purple-600"
                                    >
                                        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    </Button>
                                </div>
                            </div>
                        </>
                    ) : receiverId ? (
                        <>
                            <div className="flex items-center gap-3 p-4 border-b border-gray-200 bg-white">
                                <Avatar>
                                    <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                                        {getInitials(receiverName)}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold text-gray-900">{receiverName}</p>
                                    <p className="text-xs text-green-600">New conversation</p>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 text-center text-gray-500">
                                <MessageSquare className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                <p>No messages yet</p>
                                <p className="text-sm">Send a message to start the conversation with this candidate</p>
                            </div>
                            <div className="p-4 border-t border-gray-200 bg-white">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder={`Message ${receiverName}...`}
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        disabled={sending}
                                        className="flex-1"
                                        autoFocus
                                    />
                                    <Button 
                                        onClick={handleSendMessage}
                                        disabled={sending || !newMessage.trim()}
                                        className="bg-gradient-to-r from-blue-500 to-purple-600"
                                    >
                                        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    </Button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center p-8">
                            <Users className="w-20 h-20 text-gray-200 mb-4" />
                            <p className="text-gray-500 text-lg">No conversation selected</p>
                            <p className="text-sm text-gray-400 mb-6">Select a conversation with a candidate or start a new one</p>
                            <Button 
                                onClick={() => setShowNewChatModal(true)}
                                className="bg-gradient-to-r from-blue-500 to-purple-600"
                            >
                                Start New Conversation with Candidate
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* New Conversation Modal - Company specific */}
            {showNewChatModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Contact a Candidate</h2>
                            <button onClick={() => { setShowNewChatModal(false); setReceiverEmail(''); }} className="p-1 hover:bg-gray-100 rounded-full">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-gray-600 text-sm mb-4">Enter the candidate's email address to start a conversation</p>
                        <Input
                            placeholder="Candidate email address..."
                            value={receiverEmail}
                            onChange={(e) => setReceiverEmail(e.target.value)}
                            className="mb-4"
                            onKeyPress={(e) => e.key === 'Enter' && handleStartNewConversation()}
                        />
                        <div className="flex gap-3">
                            <Button variant="outline" onClick={() => { setShowNewChatModal(false); setReceiverEmail(''); }} className="flex-1">
                                Cancel
                            </Button>
                            <Button onClick={handleStartNewConversation} disabled={isCreatingChat || !receiverEmail.trim()} className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600">
                                {isCreatingChat ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Start Chat with Candidate'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompanyMessagesPage;