// frontend/src/pages/MessagesPage.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from "@/context/AuthContext";
import API from '@/services/api';
import { toast } from 'sonner';
import { Send, MessageSquare, Loader2, Plus, X, CheckCheck, Search, ArrowLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

/* ─────────────────────────────────────────────────────────────
   Design tokens — tweak once, applies everywhere
───────────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&display=swap');

  .msg-root { font-family: 'Geist', sans-serif; }

  /* Sidebar */
  .sidebar-item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    cursor: pointer;
    transition: background 0.15s;
    border-bottom: 1px solid #f1f5f9;
  }
  .sidebar-item:hover { background: #f8fafc; }
  .sidebar-item.active {
    background: #f0f7ff;
  }
  .sidebar-item.active::before {
    content: '';
    position: absolute;
    left: 0; top: 0; bottom: 0;
    width: 3px;
    background: var(--primary, #2563eb);
    border-radius: 0 2px 2px 0;
  }

  /* Bubble */
  .bubble-me {
    background: var(--primary, #2563eb);
    color: #fff;
    border-radius: 18px 18px 4px 18px;
  }
  .bubble-them {
    background: #f1f5f9;
    color: #1e293b;
    border-radius: 18px 18px 18px 4px;
  }
  .bubble-temp { opacity: 0.6; }

  /* Scrollbar */
  .msg-scroll::-webkit-scrollbar { width: 4px; }
  .msg-scroll::-webkit-scrollbar-track { background: transparent; }
  .msg-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }

  /* Input area */
  .input-area {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    border-top: 1px solid #e2e8f0;
    background: #fff;
  }
  .input-area input {
    flex: 1;
    border: 1px solid #e2e8f0;
    border-radius: 24px;
    padding: 10px 16px;
    font-size: 14px;
    outline: none;
    background: #f8fafc;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .input-area input:focus {
    border-color: var(--primary, #2563eb);
    box-shadow: 0 0 0 3px rgba(37,99,235,.1);
    background: #fff;
  }
  .send-btn {
    width: 40px; height: 40px;
    border-radius: 50%;
    background: var(--primary, #2563eb);
    color: #fff;
    border: none;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    transition: opacity 0.15s, transform 0.1s;
  }
  .send-btn:hover:not(:disabled) { opacity: 0.9; transform: scale(1.05); }
  .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }

  /* Unread badge */
  .unread-badge {
    min-width: 20px; height: 20px;
    border-radius: 10px;
    background: var(--primary, #2563eb);
    color: #fff;
    font-size: 11px; font-weight: 600;
    display: flex; align-items: center; justify-content: center;
    padding: 0 5px;
  }

  /* Modal overlay */
  .modal-overlay {
    position: fixed; inset: 0;
    background: rgba(15,23,42,.45);
    backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    z-index: 50;
    animation: fadeIn 0.15s;
  }
  .modal-card {
    background: #fff;
    border-radius: 16px;
    padding: 28px;
    width: 100%; max-width: 400px;
    margin: 16px;
    box-shadow: 0 24px 64px rgba(0,0,0,.15);
    animation: slideUp 0.2s;
  }
  @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
  @keyframes slideUp { from { opacity:0; transform:translateY(12px) } to { opacity:1; transform:translateY(0) } }

  /* Search box */
  .search-box {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 12px;
    background: #f1f5f9;
    border-radius: 10px;
    margin: 12px;
  }
  .search-box input {
    border: none; background: transparent;
    font-size: 13px; outline: none; width: 100%;
    color: #1e293b;
  }

  /* Typing dots */
  .typing-dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    background: #94a3b8;
    display: inline-block;
    animation: bounce 1.2s infinite;
  }
  .typing-dot:nth-child(2) { animation-delay: .2s; }
  .typing-dot:nth-child(3) { animation-delay: .4s; }
  @keyframes bounce {
    0%,60%,100% { transform: translateY(0); }
    30% { transform: translateY(-5px); }
  }

  /* Date separator */
  .date-sep {
    display: flex; align-items: center; gap: 10px;
    margin: 8px 0;
    color: #94a3b8; font-size: 11px; font-weight: 500;
    text-transform: uppercase; letter-spacing: .05em;
  }
  .date-sep::before, .date-sep::after {
    content: ''; flex: 1; height: 1px; background: #e2e8f0;
  }

  /* Avatar colour ring for selected */
  .avatar-selected { ring: 2px; ring-color: var(--primary,#2563eb); }

  /* Mobile back button */
  .back-btn {
    display: none;
    background: none; border: none;
    cursor: pointer; padding: 4px;
    color: #64748b;
  }
  @media (max-width: 640px) {
    .back-btn { display: flex; }
  }
`;

/* ─────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────── */
const getInitials = (name) => (name?.slice(0, 2) ?? 'U').toUpperCase();

const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / 86_400_000);
    if (days === 0) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (days === 1) return 'Yesterday';
    if (days < 7) return date.toLocaleDateString([], { weekday: 'short' });
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const formatDateLabel = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 86_400_000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
};

/* Group messages by date for date separators */
const groupByDate = (messages) => {
    const groups = [];
    let lastDate = null;
    messages.forEach((msg) => {
        const d = msg.createdAt ? new Date(msg.createdAt).toDateString() : null;
        if (d && d !== lastDate) {
            groups.push({ type: 'separator', label: formatDateLabel(msg.createdAt), id: `sep-${d}` });
            lastDate = d;
        }
        groups.push({ type: 'message', ...msg });
    });
    return groups;
};

/* Hue from name — consistent per-user avatar colour */
const nameHue = (name) => {
    let h = 0;
    for (let i = 0; i < (name?.length ?? 0); i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return h;
};

/* ─────────────────────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────────────────────── */
const UserAvatar = ({ name, size = 40, ring = false }) => {
    const hue = nameHue(name);
    return (
        <div style={{
            width: size, height: size, borderRadius: '50%', flexShrink: 0,
            background: `hsl(${hue},55%,52%)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 600, fontSize: size * 0.36,
            boxSizing: 'border-box',
            outline: ring ? '2px solid var(--primary,#2563eb)' : 'none',
            outlineOffset: '2px',
        }}>
            {getInitials(name)}
        </div>
    );
};

const TypingIndicator = () => (
    <div style={{ display: 'flex', justifyContent: 'flex-start', padding: '2px 0' }}>
        <div style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: '#f1f5f9', borderRadius: '18px 18px 18px 4px',
            padding: '10px 14px',
        }}>
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
        </div>
    </div>
);

/* ─────────────────────────────────────────────────────────────
   Main component
───────────────────────────────────────────────────────────── */
const MessagesPage = () => {
    const { user } = useAuth();
    const [conversations, setConversations]     = useState([]);
    const [selectedChat, setSelectedChat]       = useState(null);
    const [messages, setMessages]               = useState([]);
    const [newMessage, setNewMessage]           = useState('');
    const [loading, setLoading]                 = useState(true);
    const [sending, setSending]                 = useState(false);
    const [search, setSearch]                   = useState('');
    const [showNewChatModal, setShowNewChatModal] = useState(false);
    const [receiverEmail, setReceiverEmail]     = useState('');
    const [receiverId, setReceiverId]           = useState(null);
    const [receiverName, setReceiverName]       = useState('');
    const [isCreatingChat, setIsCreatingChat]   = useState(false);
    const [showMobileChat, setShowMobileChat]   = useState(false);

    const messagesEndRef    = useRef(null);
    const selectedChatIdRef = useRef(null);
    const inputRef          = useRef(null);

    const scrollToBottom = useCallback(() => {
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }, []);

    /* ── API calls ─────────────────────────────────────────── */
    const loadMessages = useCallback(async (conversationId) => {
        if (!conversationId) return;
        try {
            const response = await API.GetMessages(conversationId);
            let data = response.data?.data ?? response.data?.messages ?? (Array.isArray(response.data) ? response.data : []);
            setMessages(data);
            scrollToBottom();
        } catch {
            setMessages([]);
            toast.error('Failed to load messages');
        }
    }, [scrollToBottom]);

    const loadConversations = useCallback(async () => {
        try {
            const response = await API.GetConversations();
            const data = response.data?.data ?? (Array.isArray(response.data) ? response.data : []);
            setConversations(data);
            return data;
        } catch {
            toast.error('Failed to load conversations');
            return [];
        }
    }, []);

    const loadInitialData = useCallback(async () => {
        setLoading(true);
        try {
            const convData = await loadConversations();
            if (convData?.length > 0) {
                setSelectedChat(convData[0]);
                selectedChatIdRef.current = convData[0].id;
                await loadMessages(convData[0].id);
            }
        } finally {
            setLoading(false);
        }
    }, [loadConversations, loadMessages]);

    /* ── Send message ──────────────────────────────────────── */
    const handleSendMessage = useCallback(async () => {
        const content = newMessage.trim();
        if (!content || sending) return;

        const targetReceiverId = receiverId || selectedChat?.otherUserId;
        if (!targetReceiverId) {
            toast.error('Please select a conversation');
            setShowNewChatModal(true);
            return;
        }

        const tempId = `temp-${Date.now()}`;
        const tempMsg = {
            id: tempId, content,
            createdAt: new Date().toISOString(),
            conversationId: selectedChat?.id,
            sender: { id: user?.id, name: user?.email?.split('@')[0] || 'You' },
            isTemp: true,
        };

        setMessages(prev => [...prev, tempMsg]);
        setNewMessage('');
        setSending(true);
        scrollToBottom();

        try {
            const response = await API.SendMessage({ receiverId: targetReceiverId, content });
            const realMsg = response.data?.data || response;
            setMessages(prev => prev.map(m => m.id === tempId ? { ...realMsg, isTemp: false } : m));
            await loadConversations();
        } catch {
            setMessages(prev => prev.filter(m => m.id !== tempId));
            toast.error('Failed to send message');
            setNewMessage(content);
        } finally {
            setSending(false);
        }
    }, [newMessage, sending, selectedChat, receiverId, user, loadConversations, scrollToBottom]);

    /* ── Select chat ───────────────────────────────────────── */
    const handleSelectChat = useCallback((chat) => {
        if (!chat?.id) return;
        setSelectedChat(chat);
        setReceiverId(null);
        setReceiverName('');
        selectedChatIdRef.current = chat.id;
        loadMessages(chat.id);
        setShowMobileChat(true);
        setTimeout(() => inputRef.current?.focus(), 200);
    }, [loadMessages]);

    /* ── New conversation ──────────────────────────────────── */
    const handleStartNewConversation = useCallback(async () => {
        if (!receiverEmail.trim()) { toast.error('Please enter an email'); return; }
        setIsCreatingChat(true);
        try {
            const res = await API.SearchUserByEmail(receiverEmail.trim());
            const found = res.data?.data || res.data;
            if (!found?.id) { toast.error('User not found'); return; }
            if (found.id === user?.id) { toast.error('You cannot message yourself'); return; }
            setReceiverId(found.id);
            setReceiverName(found.name || found.email);
            setShowNewChatModal(false);
            setReceiverEmail('');
            setSelectedChat(null);
            setMessages([]);
            setShowMobileChat(true);
        } catch {
            toast.error('Could not find user');
        } finally {
            setIsCreatingChat(false);
        }
    }, [receiverEmail, user]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
    };

    useEffect(() => { loadInitialData(); }, [loadInitialData]);

    /* ── Derived ───────────────────────────────────────────── */
    const filtered = conversations.filter(c =>
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.email?.toLowerCase().includes(search.toLowerCase())
    );

    const chatName    = selectedChat?.name || receiverName || 'Unknown';
    const chatEmail   = selectedChat?.email || '';
    const grouped     = groupByDate(messages);

    /* ── Render ────────────────────────────────────────────── */
    return (
        <>
            <style>{CSS}</style>

            <div className="msg-root" style={{
                height: 'calc(100vh - 130px)',
                display: 'flex',
                borderRadius: 16,
                overflow: 'hidden',
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 3px rgba(0,0,0,.06)',
                background: '#fff',
            }}>

                {/* ══ SIDEBAR ══════════════════════════════════════ */}
                <div style={{
                    width: 300, flexShrink: 0,
                    display: 'flex', flexDirection: 'column',
                    borderRight: '1px solid #e2e8f0',
                    background: '#fff',
                    ...(showMobileChat ? { display: 'none' } : {}),
                }}>
                    {/* Header */}
                    <div style={{ padding: '20px 16px 8px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                            <span style={{ fontWeight: 600, fontSize: 16, color: '#0f172a' }}>Messages</span>
                            <button
                                onClick={() => setShowNewChatModal(true)}
                                title="New conversation"
                                style={{
                                    width: 32, height: 32, borderRadius: 8,
                                    background: 'var(--primary,#2563eb)',
                                    border: 'none', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#fff', transition: 'opacity .15s',
                                }}
                                onMouseOver={e => e.currentTarget.style.opacity = '.85'}
                                onMouseOut={e => e.currentTarget.style.opacity = '1'}
                            >
                                <Plus size={16} />
                            </button>
                        </div>
                        {/* Search */}
                        <div className="search-box">
                            <Search size={14} color="#94a3b8" style={{ flexShrink: 0 }} />
                            <input
                                placeholder="Search…"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* List */}
                    <div style={{ flex: 1, overflowY: 'auto' }} className="msg-scroll">
                        {loading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} style={{ display: 'flex', gap: 12, padding: '14px 16px', alignItems: 'center' }}>
                                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#f1f5f9', flexShrink: 0 }} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ height: 12, background: '#f1f5f9', borderRadius: 6, marginBottom: 6, width: '60%' }} />
                                        <div style={{ height: 10, background: '#f8fafc', borderRadius: 6, width: '80%' }} />
                                    </div>
                                </div>
                            ))
                        ) : filtered.length === 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: 24, textAlign: 'center' }}>
                                <MessageSquare size={40} color="#e2e8f0" style={{ marginBottom: 12 }} />
                                <p style={{ fontWeight: 500, color: '#64748b', fontSize: 14 }}>
                                    {search ? 'No results' : 'No conversations yet'}
                                </p>
                                {!search && (
                                    <button
                                        onClick={() => setShowNewChatModal(true)}
                                        style={{
                                            marginTop: 12, padding: '8px 16px',
                                            background: 'var(--primary,#2563eb)', color: '#fff',
                                            border: 'none', borderRadius: 8, cursor: 'pointer',
                                            fontSize: 13, fontWeight: 500,
                                        }}
                                    >
                                        Start a conversation
                                    </button>
                                )}
                            </div>
                        ) : (
                            filtered.map((conv) => {
                                const active = selectedChat?.id === conv.id;
                                return (
                                    <div
                                        key={conv.id}
                                        className={`sidebar-item${active ? ' active' : ''}`}
                                        onClick={() => handleSelectChat(conv)}
                                    >
                                        <UserAvatar name={conv.name} ring={active} />
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 3 }}>
                                                <span style={{ fontWeight: active ? 600 : 500, fontSize: 14, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 130 }}>
                                                    {conv.name}
                                                </span>
                                                <span style={{ fontSize: 11, color: '#94a3b8', flexShrink: 0, marginLeft: 4 }}>
                                                    {formatTime(conv.lastMessageTime)}
                                                </span>
                                            </div>
                                            <p style={{ fontSize: 12.5, color: conv.unreadCount > 0 ? '#1e293b' : '#94a3b8', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: conv.unreadCount > 0 ? 500 : 400 }}>
                                                {conv.lastMessage || 'No messages yet'}
                                            </p>
                                        </div>
                                        {conv.unreadCount > 0 && (
                                            <div className="unread-badge">{conv.unreadCount > 9 ? '9+' : conv.unreadCount}</div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* ══ CHAT AREA ════════════════════════════════════ */}
                <div style={{
                    flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0,
                    background: '#fafafa',
                }}>
                    {(selectedChat || receiverId) ? (
                        <>
                            {/* Chat Header */}
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: 12,
                                padding: '14px 20px',
                                background: '#fff',
                                borderBottom: '1px solid #e2e8f0',
                                flexShrink: 0,
                            }}>
                                {/* Mobile back */}
                                <button
                                    className="back-btn"
                                    onClick={() => setShowMobileChat(false)}
                                >
                                    <ArrowLeft size={20} />
                                </button>

                                <UserAvatar name={chatName} size={38} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{ fontWeight: 600, fontSize: 14.5, color: '#0f172a', margin: 0 }}>{chatName}</p>
                                    {chatEmail && (
                                        <p style={{ fontSize: 12, color: '#94a3b8', margin: 0 }}>{chatEmail}</p>
                                    )}
                                    {receiverId && !selectedChat && (
                                        <p style={{ fontSize: 12, color: '#22c55e', margin: 0 }}>New conversation</p>
                                    )}
                                </div>
                            </div>

                            {/* Messages */}
                            <div
                                className="msg-scroll"
                                style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}
                            >
                                {messages.length === 0 && !sending ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center' }}>
                                        <div style={{
                                            width: 64, height: 64, borderRadius: '50%',
                                            background: '#f1f5f9',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            marginBottom: 14,
                                        }}>
                                            <MessageSquare size={28} color="#cbd5e1" />
                                        </div>
                                        <p style={{ fontWeight: 500, color: '#64748b', margin: '0 0 4px' }}>No messages yet</p>
                                        <p style={{ fontSize: 13, color: '#94a3b8', margin: 0 }}>Say hello 👋</p>
                                    </div>
                                ) : (
                                    grouped.map((item) => {
                                        if (item.type === 'separator') {
                                            return <div key={item.id} className="date-sep">{item.label}</div>;
                                        }
                                        const isMe = Number(item.sender?.id) === Number(user?.id);
                                        return (
                                            <div
                                                key={item.id}
                                                style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: 2 }}
                                            >
                                                {!isMe && (
                                                    <UserAvatar name={item.sender?.name || chatName} size={28} />
                                                )}
                                                <div
                                                    className={`${isMe ? 'bubble-me' : 'bubble-them'}${item.isTemp ? ' bubble-temp' : ''}`}
                                                    style={{
                                                        maxWidth: '65%',
                                                        padding: '9px 13px',
                                                        margin: isMe ? '0 0 0 8px' : '0 0 0 8px',
                                                    }}
                                                >
                                                    <p style={{ fontSize: 14, margin: 0, lineHeight: 1.45, wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                                                        {item.content}
                                                    </p>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 4, justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                                                        <span style={{ fontSize: 11, opacity: .7 }}>{formatTime(item.createdAt)}</span>
                                                        {isMe && item.isRead && <CheckCheck size={12} style={{ opacity: .7 }} />}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                {sending && <TypingIndicator />}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <div className="input-area">
                                <input
                                    ref={inputRef}
                                    placeholder={`Message ${chatName}…`}
                                    value={newMessage}
                                    onChange={e => setNewMessage(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    disabled={sending}
                                />
                                <button
                                    className="send-btn"
                                    onClick={handleSendMessage}
                                    disabled={sending || !newMessage.trim()}
                                >
                                    {sending
                                        ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                        : <Send size={16} />
                                    }
                                </button>
                            </div>
                        </>
                    ) : (
                        /* Empty state */
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', padding: 32 }}>
                            <div style={{
                                width: 80, height: 80, borderRadius: '50%',
                                background: '#f1f5f9',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                marginBottom: 18,
                            }}>
                                <MessageSquare size={36} color="#cbd5e1" />
                            </div>
                            <p style={{ fontWeight: 600, fontSize: 16, color: '#1e293b', margin: '0 0 6px' }}>Your messages</p>
                            <p style={{ fontSize: 13.5, color: '#94a3b8', margin: '0 0 20px' }}>Select a conversation or start a new one</p>
                            <button
                                onClick={() => setShowNewChatModal(true)}
                                style={{
                                    padding: '10px 20px',
                                    background: 'var(--primary,#2563eb)', color: '#fff',
                                    border: 'none', borderRadius: 10, cursor: 'pointer',
                                    fontSize: 14, fontWeight: 500,
                                    display: 'flex', alignItems: 'center', gap: 6,
                                }}
                            >
                                <Plus size={16} /> New conversation
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* ══ NEW CHAT MODAL ══════════════════════════════════ */}
            {showNewChatModal && (
                <div className="modal-overlay" onClick={() => setShowNewChatModal(false)}>
                    <div className="modal-card" onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                            <p style={{ fontWeight: 700, fontSize: 17, color: '#0f172a', margin: 0 }}>New conversation</p>
                            <button
                                onClick={() => { setShowNewChatModal(false); setReceiverEmail(''); }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 6, color: '#64748b' }}
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <p style={{ fontSize: 13.5, color: '#64748b', margin: '0 0 20px' }}>
                            Enter the email of the person you'd like to message.
                        </p>

                        <div style={{ position: 'relative', marginBottom: 20 }}>
                            <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                            <input
                                placeholder="Email address…"
                                value={receiverEmail}
                                onChange={e => setReceiverEmail(e.target.value)}
                                onKeyPress={e => e.key === 'Enter' && handleStartNewConversation()}
                                autoFocus
                                style={{
                                    width: '100%', boxSizing: 'border-box',
                                    padding: '10px 12px 10px 36px',
                                    border: '1px solid #e2e8f0', borderRadius: 10,
                                    fontSize: 14, outline: 'none',
                                    transition: 'border-color .15s, box-shadow .15s',
                                }}
                                onFocus={e => { e.target.style.borderColor = 'var(--primary,#2563eb)'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,.1)'; }}
                                onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: 10 }}>
                            <button
                                onClick={() => { setShowNewChatModal(false); setReceiverEmail(''); }}
                                style={{
                                    flex: 1, padding: '10px', border: '1px solid #e2e8f0',
                                    borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 500,
                                    color: '#64748b', background: '#fff', transition: 'background .15s',
                                }}
                                onMouseOver={e => e.currentTarget.style.background = '#f8fafc'}
                                onMouseOut={e => e.currentTarget.style.background = '#fff'}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleStartNewConversation}
                                disabled={isCreatingChat || !receiverEmail.trim()}
                                style={{
                                    flex: 1, padding: '10px',
                                    background: 'var(--primary,#2563eb)', color: '#fff',
                                    border: 'none', borderRadius: 10, cursor: 'pointer',
                                    fontSize: 14, fontWeight: 500,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                                    opacity: isCreatingChat || !receiverEmail.trim() ? .5 : 1,
                                    transition: 'opacity .15s',
                                }}
                            >
                                {isCreatingChat ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : 'Start chat'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default MessagesPage;