// src/components/NotificationPanel.jsx
// ⚠️  Only React component exports here — keeps Vite Fast Refresh happy.

import { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, X, Clock, RefreshCw, AlertCircle, MailOpen } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { NOTIFICATION_META } from '@/context/notificationMeta';
import { useOnClickOutside, useEscapeKey } from '@/hooks/useOnClickOutside';
import { cn } from '@/lib/utils';

// ─── Time formatter ────────────────────────────────────────────────────────────
const formatTime = (ds) => {
  if (!ds) return '';
  const diff = Date.now() - new Date(ds).getTime();
  const m   = Math.floor(diff / 60_000);
  const h   = Math.floor(diff / 3_600_000);
  const day = Math.floor(diff / 86_400_000);
  if (m   < 1)  return 'Just now';
  if (m   < 60) return `${m}m ago`;
  if (h   < 24) return `${h}h ago`;
  if (day <  7) return `${day}d ago`;
  return new Date(ds).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// ─── Single row ────────────────────────────────────────────────────────────────
const NotificationItem = ({ notification, onRead, onDelete }) => {
  const meta = NOTIFICATION_META[notification.type] ?? NOTIFICATION_META.DEFAULT;
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={notification.title}
      className={cn(
        'relative flex gap-3 px-4 py-3 cursor-pointer group',
        'hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:bg-gray-50',
        !notification.read && 'bg-indigo-50/40'
      )}
      onClick={() => !notification.read && onRead(notification.id)}
      onKeyDown={(e) => e.key === 'Enter' && !notification.read && onRead(notification.id)}
    >
      {/* Coloured icon bubble */}
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-base flex-shrink-0 mt-0.5"
        style={{ backgroundColor: meta.color + '1a' }}
      >
        {notification.icon}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0 pr-6">
        <div className="flex items-start justify-between gap-1">
          <p className={cn(
            'text-sm leading-snug',
            notification.read ? 'text-gray-600 font-normal' : 'text-gray-900 font-semibold'
          )}>
            {notification.title}
          </p>
          {!notification.read && (
            <span
              className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
              style={{ backgroundColor: meta.color }}
            />
          )}
        </div>
        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notification.message}</p>
        <div className="flex items-center gap-2 mt-1">
          <Clock className="w-3 h-3 text-gray-400" />
          <span className="text-[11px] text-gray-400">{formatTime(notification.createdAt)}</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: meta.color + '15', color: meta.color }}
          >
            {meta.label}
          </span>
        </div>
        {notification.link && (
          <Link
            to={notification.link}
            className="inline-block mt-1 text-xs font-medium hover:underline"
            style={{ color: meta.color }}
            onClick={(e) => e.stopPropagation()}
          >
            View details →
          </Link>
        )}
      </div>

      {/* Hover actions — absolutely positioned so they never push layout */}
      <div className="absolute right-2 top-2 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {!notification.read && (
          <button
            title="Mark as read"
            onClick={(e) => { e.stopPropagation(); onRead(notification.id); }}
            className="p-1 rounded hover:bg-indigo-100 transition-colors"
          >
            <MailOpen className="w-3.5 h-3.5 text-indigo-400" />
          </button>
        )}
        <button
          title="Delete"
          onClick={(e) => { e.stopPropagation(); onDelete(notification.id); }}
          className="p-1 rounded hover:bg-red-100 transition-colors"
        >
          <X className="w-3.5 h-3.5 text-gray-400 hover:text-red-400" />
        </button>
      </div>
    </div>
  );
};

// ─── Dropdown (rendered via portal so fixed positioning is never trapped) ──────
const NotificationDropdown = ({ anchorRef, onClose }) => {
  const {
    notifications, unreadCount, loading, error,
    markAsRead, markAllAsRead, deleteNotification,
    clearAllNotifications, fetchNotifications,
  } = useNotifications();

  const dropdownRef = useRef(null);

  // Close on outside click (exclude the bell button itself)
  useOnClickOutside([dropdownRef, anchorRef], onClose, true);
  // Close on Escape
  useEscapeKey(onClose, true);

  // ── Position the dropdown under the bell button ────────────────────────────
  const [pos, setPos] = useState({ top: 0, right: 0 });

  useEffect(() => {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    setPos({
      top:   rect.bottom + window.scrollY + 8,   // 8px gap
      right: window.innerWidth - rect.right,
    });
  }, [anchorRef]);

  return createPortal(
    <div
      ref={dropdownRef}
      role="dialog"
      aria-label="Notifications"
      style={{ top: pos.top, right: pos.right }}
      className={cn(
        'fixed w-96 bg-white rounded-2xl border border-gray-200 shadow-2xl z-[9999]',
        'flex flex-col overflow-hidden',
        'animate-in fade-in-0 zoom-in-95 duration-150'
      )}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/70 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-600" />
          <span className="font-semibold text-sm text-gray-900">Notifications</span>
          {unreadCount > 0 && (
            <span className="text-[11px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-medium">
              {unreadCount} new
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => fetchNotifications(true)}
            className="p-1.5 rounded hover:bg-gray-200 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={cn('w-3.5 h-3.5 text-gray-400', loading && 'animate-spin')} />
          </button>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-1 text-[11px] text-gray-500 hover:text-indigo-600 px-2 py-1 rounded hover:bg-indigo-50 transition-colors"
            >
              <CheckCheck className="w-3 h-3" /> All read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={clearAllNotifications}
              className="flex items-center gap-1 text-[11px] text-gray-500 hover:text-red-500 px-2 py-1 rounded hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-gray-200 transition-colors ml-1"
            aria-label="Close notifications"
          >
            <X className="w-3.5 h-3.5 text-gray-400" />
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="overflow-y-auto max-h-[420px] divide-y divide-gray-100">
        {loading && notifications.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-12 text-gray-400">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span className="text-sm">Loading…</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center px-4">
            <AlertCircle className="w-8 h-8 text-red-400" />
            <p className="text-sm text-red-500">{error}</p>
            <button onClick={() => fetchNotifications()} className="text-xs text-indigo-600 hover:underline">
              Retry
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-14 text-center px-4">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
              <Bell className="w-5 h-5 text-gray-300" />
            </div>
            <p className="text-sm font-medium text-gray-500">All caught up!</p>
            <p className="text-xs text-gray-400">New notifications will appear here</p>
          </div>
        ) : (
          notifications.map(n => (
            <NotificationItem
              key={n.id}
              notification={n}
              onRead={markAsRead}
              onDelete={deleteNotification}
            />
          ))
        )}
      </div>

      {/* ── Footer ── */}
      {notifications.length > 0 && (
        <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50/70 flex justify-between items-center flex-shrink-0">
          <span className="text-xs text-gray-400">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All read'}
          </span>
          <Link
            to="/notifications"
            className="text-xs font-medium text-indigo-600 hover:underline"
            onClick={onClose}
          >
            View all →
          </Link>
        </div>
      )}
    </div>,
    document.body           // ← portal target: escapes any overflow/transform parent
  );
};

// ─── Bell button (the only thing in the normal DOM flow) ──────────────────────
const NotificationPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef           = useRef(null);
  const { unreadCount }     = useNotifications();

  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(v => !v), []);

  return (
    <>
      <button
        ref={buttonRef}
        onClick={toggle}
        aria-label="Toggle notifications"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-red-500 rounded-full flex items-center justify-center">
            <span className="text-[10px] font-bold text-white px-0.5 leading-none">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          </span>
        )}
      </button>

      {/* Dropdown lives in a portal — no overlay div, no z-index fighting */}
      {isOpen && (
        <NotificationDropdown anchorRef={buttonRef} onClose={close} />
      )}
    </>
  );
};

export default NotificationPanel;