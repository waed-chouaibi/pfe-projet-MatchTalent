// src/pages/NotificationsPage.jsx
// ⚠️  Only React component exports here — keeps Vite Fast Refresh happy.

import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell, CheckCheck, Trash2, RefreshCw, Filter, Search,
  Clock, AlertCircle, ChevronLeft, MailOpen, Inbox,
} from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { NOTIFICATION_META } from '@/context/notificationMeta';   // ← fixed import
import { cn } from '@/lib/utils';

// ─── helpers ──────────────────────────────────────────────────────────────────
const formatTime = (ds) => {
  if (!ds) return '';
  const d   = new Date(ds);
  const diff = Date.now() - d.getTime();
  const m   = Math.floor(diff / 60_000);
  const h   = Math.floor(diff / 3_600_000);
  const day = Math.floor(diff / 86_400_000);
  if (m   < 1)  return 'Just now';
  if (m   < 60) return `${m} minute${m > 1 ? 's' : ''} ago`;
  if (h   < 24) return `${h} hour${h > 1 ? 's' : ''} ago`;
  if (day <  7) return `${day} day${day > 1 ? 's' : ''} ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const PAGE_SIZE    = 15;
const TYPE_FILTERS = ['All', 'NOUVELLE_OFFRE', 'CANDIDATURE_REPONDUE', 'MESSAGE', 'BADGE', 'RAPPEL'];
const READ_FILTERS = ['All', 'Unread', 'Read'];

// ─── Notification card ────────────────────────────────────────────────────────
const NotificationCard = ({ notification, onRead, onDelete }) => {
  const meta = NOTIFICATION_META[notification.type] ?? NOTIFICATION_META.DEFAULT;
  return (
    <div
      role="button"
      tabIndex={0}
      className={cn(
        'relative flex gap-4 px-5 py-4 rounded-xl border transition-all duration-200 cursor-pointer group',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300',
        notification.read
          ? 'bg-white border-gray-100 hover:border-gray-200 hover:shadow-sm'
          : 'bg-indigo-50/50 border-indigo-100 hover:shadow-md'
      )}
      onClick={() => !notification.read && onRead(notification.id)}
      onKeyDown={(e) => e.key === 'Enter' && !notification.read && onRead(notification.id)}
    >
      {/* Unread bar */}
      {!notification.read && (
        <span
          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
          style={{ backgroundColor: meta.color }}
        />
      )}

      {/* Icon */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ backgroundColor: meta.color + '18' }}
      >
        {notification.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2 justify-between">
          <div>
            <p className={cn(
              'text-sm leading-snug',
              notification.read ? 'text-gray-700 font-normal' : 'text-gray-900 font-semibold'
            )}>
              {notification.title}
            </p>
            <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{notification.message}</p>
          </div>
          <span
            className="text-[11px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap flex-shrink-0"
            style={{ backgroundColor: meta.color + '15', color: meta.color }}
          >
            {meta.label}
          </span>
        </div>

        <div className="flex items-center gap-3 mt-2">
          <div className="flex items-center gap-1 text-gray-400">
            <Clock className="w-3 h-3" />
            <span className="text-xs">{formatTime(notification.createdAt)}</span>
          </div>
          {notification.link && (
            <Link
              to={notification.link}
              className="text-xs font-medium hover:underline"
              style={{ color: meta.color }}
              onClick={(e) => e.stopPropagation()}
            >
              View details →
            </Link>
          )}
        </div>
      </div>

      {/* Hover actions */}
      <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!notification.read && (
          <button
            title="Mark as read"
            onClick={(e) => { e.stopPropagation(); onRead(notification.id); }}
            className="p-1.5 rounded-lg hover:bg-indigo-100 transition-colors"
          >
            <MailOpen className="w-4 h-4 text-indigo-500" />
          </button>
        )}
        <button
          title="Delete"
          onClick={(e) => { e.stopPropagation(); onDelete(notification.id); }}
          className="p-1.5 rounded-lg hover:bg-red-100 transition-colors"
        >
          <Trash2 className="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const NotificationsPage = () => {
  const {
    notifications, unreadCount, loading, error,
    markAsRead, markAllAsRead, deleteNotification,
    clearAllNotifications, fetchNotifications,
  } = useNotifications();

  const [search,     setSearch]     = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [readFilter, setReadFilter] = useState('All');
  const [page,       setPage]       = useState(1);

  const filtered = useMemo(() => notifications.filter(n => {
    const matchSearch = !search
      || n.title.toLowerCase().includes(search.toLowerCase())
      || n.message.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'All' || n.type === typeFilter;
    const matchRead = readFilter === 'All' ? true : readFilter === 'Unread' ? !n.read : n.read;
    return matchSearch && matchType && matchRead;
  }), [notifications, search, typeFilter, readFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const updateFilter = (setter) => (val) => { setter(val); setPage(1); };

  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="p-2 rounded-lg hover:bg-gray-200 transition-colors text-gray-500">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Bell className="w-5 h-5 text-indigo-600" />
                Notifications
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                {notifications.length} total · {unreadCount} unread
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchNotifications()}
              className="p-2 rounded-lg hover:bg-gray-200 transition-colors text-gray-500"
              title="Refresh"
            >
              <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <CheckCheck className="w-4 h-4" /> Mark all read
              </button>
            )}
            {notifications.length > 0 && (
              <button
                onClick={clearAllNotifications}
                className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-white border border-red-200 text-red-500 rounded-lg hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Clear all
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-5 space-y-3 shadow-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search notifications…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="flex items-center gap-1 text-xs text-gray-500 mr-1">
              <Filter className="w-3 h-3" /> Filter:
            </span>
            {READ_FILTERS.map(f => (
              <button
                key={f}
                onClick={() => updateFilter(setReadFilter)(f)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                  readFilter === f ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {f}
              </button>
            ))}
            <span className="text-gray-300 self-center">|</span>
            {TYPE_FILTERS.map(f => {
              const meta = NOTIFICATION_META[f];
              return (
                <button
                  key={f}
                  onClick={() => updateFilter(setTypeFilter)(f)}
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1',
                    typeFilter === f ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                  style={typeFilter === f && meta ? { backgroundColor: meta.color } : {}}
                >
                  {meta && <span>{meta.icon}</span>}
                  {meta ? meta.label : 'All'}
                </button>
              );
            })}
          </div>
        </div>

        {/* List */}
        {loading && notifications.length === 0 ? (
          <div className="flex items-center justify-center py-20 gap-2 text-gray-400">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span>Loading notifications…</span>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
            <p className="text-red-500 font-medium">{error}</p>
            <button onClick={() => fetchNotifications()} className="mt-3 text-sm text-indigo-600 hover:underline">
              Try again
            </button>
          </div>
        ) : paginated.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-7 h-7 text-gray-300" />
            </div>
            <p className="text-gray-500 font-medium">No notifications found</p>
            <p className="text-sm text-gray-400 mt-1">
              {search || typeFilter !== 'All' || readFilter !== 'All'
                ? 'Try adjusting your filters'
                : 'New notifications will appear here'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {paginated.map(n => (
              <NotificationCard
                key={n.id}
                notification={n}
                onRead={markAsRead}
                onDelete={deleteNotification}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={cn(
                  'w-8 h-8 text-sm rounded-lg transition-colors',
                  p === page
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'border border-gray-200 text-gray-600 hover:bg-gray-100'
                )}
              >
                {p}
              </button>
            ))}
            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        )}

        {filtered.length > 0 && (
          <p className="text-center text-xs text-gray-400 mt-4">
            Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} notification{filtered.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;