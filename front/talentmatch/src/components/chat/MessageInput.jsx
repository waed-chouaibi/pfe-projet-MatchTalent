// src/components/chat/MessageInput.jsx
import React, { useState, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2 } from 'lucide-react';

const MessageInput = ({ onSend, disabled, onTyping }) => {
    const [message, setMessage] = useState('');
    const typingTimeoutRef = useRef(null);

    const handleSend = useCallback(() => {
        if (message.trim() && !disabled) {
            onSend(message.trim());
            setMessage('');
        }
    }, [message, disabled, onSend]);

    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }, [handleSend]);

    const handleChange = useCallback((e) => {
        const newValue = e.target.value;
        setMessage(newValue);
        
        if (onTyping && newValue.trim()) {
            onTyping(true);
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => onTyping(false), 1000);
        }
    }, [onTyping]);

    return (
        <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex gap-2">
                <Input
                    placeholder="Type a message... (Press Enter to send)"
                    value={message}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    disabled={disabled}
                    className="flex-1"
                />
                <Button 
                    onClick={handleSend}
                    disabled={disabled || !message.trim()}
                    className="bg-gradient-to-r from-primary to-primary/90"
                >
                    {disabled ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">
                Press Enter to send, Shift+Enter for new line
            </p>
        </div>
    );
};

export default React.memo(MessageInput);