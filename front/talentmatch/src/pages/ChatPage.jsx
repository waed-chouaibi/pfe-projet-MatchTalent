// src/pages/ChatPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from "@/context/AuthContext";
import { useChat } from '@/hooks/useChat';
import ConversationsList from '@/components/chat/ConversationsList';
import MessageBubble from '@/components/chat/MessageBubble';
import MessageInput from '@/components/chat/MessageInput';
import NotificationBell from '@/components/chat/NotificationBell';
import { MessageSquare, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';

const ChatPage = () => {
    const { user, token } = useAuth();
    const {
        conversations,
        selectedConversation,
        messages,
        loading,
        sending,
        unreadCount,
        sendMessage,
        selectConversation,
        messagesEndRef,
        handleScroll
    } = useChat(user?.id, token);

    const [otherUser, setOtherUser] = useState(null);

    useEffect(() => {
        if (selectedConversation && user) {
            // Fetch other user details
            // This would need an API endpoint to get user by ID
            setOtherUser({
                id: selectedConversation.otherUserId,
                name: selectedConversation.otherUserName || 'User'
            });
        }
    }, [selectedConversation, user]);

    const formatTime = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        
        if (days === 0) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (days === 1) {
            return 'Yesterday';
        } else if (days < 7) {
            return date.toLocaleDateString([], { weekday: 'short' });
        }
        return date.toLocaleDateString();
    };

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.slice(0, 2).toUpperCase();
    };

    if (loading) {
        return (
            <div className="h-[calc(100vh-120px)] bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="flex h-full">
                    <div className="w-80 border-r border-gray-200 p-4">
                        <Skeleton className="h-10 w-full mb-4" />
                        {[1, 2, 3].map(i => (
                            <div key={i} className="flex items-center gap-3 mb-4">
                                <Skeleton className="w-12 h-12 rounded-full" />
                                <div className="flex-1">
                                    <Skeleton className="h-4 w-32 mb-2" />
                                    <Skeleton className="h-3 w-48" />
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex-1 flex flex-col">
                        <div className="p-4 border-b border-gray-200">
                            <Skeleton className="h-8 w-48" />
                        </div>
                        <div className="flex-1 p-4">
                            <Skeleton className="h-20 w-48 mb-4 ml-auto" />
                            <Skeleton className="h-20 w-48" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-120px)] bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
            <div className="flex h-full">
                {/* Conversations Sidebar */}
                <div className="w-80 border-r border-gray-200 bg-gray-50">
                    <ConversationsList
                        conversations={conversations}
                        selectedConversation={selectedConversation}
                        onSelectConversation={selectConversation}
                        loading={loading}
                    />
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col bg-white">
                    {selectedConversation ? (
                        <>
                            {/* Chat Header */}
                            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarFallback className="bg-gradient-to-r from-primary to-primary/70 text-white">
                                            {getInitials(otherUser?.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {otherUser?.name || 'User'}
                                        </p>
                                        <p className="text-xs text-gray-500">Online</p>
                                    </div>
                                </div>
                                <NotificationBell 
                                    unreadCount={unreadCount} 
                                    onNotificationClick={(notif) => console.log(notif)}
                                />
                            </div>

                            {/* Messages Area */}
                            <div 
                                className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-white"
                                onScroll={handleScroll}
                            >
                                {messages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center">
                                        <MessageSquare className="w-16 h-16 text-gray-200 mb-4" />
                                        <p className="text-gray-500">No messages yet</p>
                                        <p className="text-sm text-gray-400">Send a message to start the conversation</p>
                                    </div>
                                ) : (
                                    messages.map((msg) => (
                                        <MessageBubble
                                            key={msg.id}
                                            message={msg}
                                            isMe={msg.senderId === user?.id}
                                            formatTime={formatTime}
                                        />
                                    ))
                                )}
                                {sending && (
                                    <div className="flex justify-end">
                                        <div className="bg-gray-200 rounded-2xl px-4 py-2">
                                            <div className="flex gap-1">
                                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></span>
                                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-300"></span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Input */}
                            <MessageInput
                                onSend={(content) => sendMessage(content, selectedConversation.otherUserId, selectedConversation.id)}
                                disabled={sending}
                            />
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center p-8">
                            <MessageSquare className="w-20 h-20 text-gray-200 mb-4" />
                            <p className="text-gray-500 text-lg">No conversation selected</p>
                            <p className="text-sm text-gray-400 mt-2">Select a conversation to start messaging</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatPage;