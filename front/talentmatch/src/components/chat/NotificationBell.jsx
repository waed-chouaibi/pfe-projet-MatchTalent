// src/components/chat/NotificationBell.jsx
import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import chatService from '@/services/chatService';

const NotificationBell = ({ unreadCount, onNotificationClick }) => {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const unsubscribe = chatService.onNewNotification((data) => {
            setNotifications(prev => [{
                id: Date.now(),
                message: data.message,
                type: data.type,
                timestamp: new Date()
            }, ...prev].slice(0, 10));
        });

        return () => unsubscribe();
    }, []);

    const handleClear = () => {
        setNotifications([]);
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0">
                <div className="p-3 border-b border-gray-200">
                    <h3 className="font-semibold">Notifications</h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            No new notifications
                        </div>
                    ) : (
                        notifications.map((notif) => (
                            <div
                                key={notif.id}
                                className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                                onClick={() => onNotificationClick?.(notif)}
                            >
                                <p className="text-sm">{notif.message}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                    {notif.timestamp.toLocaleTimeString()}
                                </p>
                            </div>
                        ))
                    )}
                </div>
                {notifications.length > 0 && (
                    <div className="p-2 border-t border-gray-200">
                        <Button variant="ghost" size="sm" className="w-full text-sm" onClick={handleClear}>
                            Clear all
                        </Button>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
};

export default NotificationBell;