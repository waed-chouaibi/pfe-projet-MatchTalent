// src/components/chat/ConversationsList.jsx
import React, { useState } from 'react';
import { Search, MessageSquare, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const ConversationsList = ({ conversations, selectedConversation, onSelectConversation, loading }) => {
    const [search, setSearch] = useState('');

    const filteredConversations = conversations.filter(conv =>
        conv.otherUserName?.toLowerCase().includes(search.toLowerCase())
    );

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.slice(0, 2).toUpperCase();
    };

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

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full p-8">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-200">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        placeholder="Search conversations..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {filteredConversations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <MessageSquare className="w-12 h-12 text-gray-300 mb-3" />
                        <p className="text-gray-500 font-medium">No conversations yet</p>
                        <p className="text-sm text-gray-400 mt-2">Start messaging to see conversations</p>
                    </div>
                ) : (
                    filteredConversations.map((conv) => (
                        <div
                            key={conv.id}
                            onClick={() => onSelectConversation(conv)}
                            className={cn(
                                "flex items-center gap-3 p-4 cursor-pointer transition-all hover:bg-gray-50",
                                selectedConversation?.id === conv.id && "bg-primary/5 border-l-4 border-primary"
                            )}
                        >
                            <Avatar>
                                <AvatarFallback className="bg-gradient-to-r from-primary to-primary/70 text-white">
                                    {getInitials(conv.otherUserName)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                    <p className="font-semibold text-gray-900 truncate">
                                        {conv.otherUserName || 'User'}
                                    </p>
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
    );
};

export default ConversationsList;