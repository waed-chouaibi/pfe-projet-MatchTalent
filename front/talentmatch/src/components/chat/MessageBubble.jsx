// src/components/chat/MessageBubble.jsx
import React from 'react';
import { cn } from '@/lib/utils';
import { Check, CheckCheck } from 'lucide-react';

const MessageBubble = ({ message, isMe, formatTime }) => {
    const { content, createdAt, isRead, isTemp } = message;

    return (
        <div className={cn("flex", isMe ? "justify-end" : "justify-start")}>
            <div className={cn(
                "max-w-[70%] rounded-2xl px-4 py-2 shadow-sm transition-all hover:shadow-md",
                isMe 
                    ? "bg-gradient-to-r from-primary to-primary/90 text-white" 
                    : "bg-gray-100 text-gray-900"
            )}>
                <p className="text-sm break-words whitespace-pre-wrap">{content}</p>
                <div className={cn(
                    "flex items-center gap-1 mt-1",
                    isMe ? "justify-end" : "justify-start"
                )}>
                    <p className={cn(
                        "text-xs",
                        isMe ? "text-primary-100" : "text-gray-500"
                    )}>
                        {formatTime(createdAt)}
                    </p>
                    {isMe && !isTemp && (
                        isRead ? (
                            <CheckCheck className="w-3 h-3 text-primary-200" />
                        ) : (
                            <Check className="w-3 h-3 text-primary-200" />
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default React.memo(MessageBubble);