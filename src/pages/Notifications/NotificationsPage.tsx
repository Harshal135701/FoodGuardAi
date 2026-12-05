import React, { useMemo, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Eye,
  MailOpen,
  Search,
  Trash2,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useFoodGuard } from '../../context/FoodGuardContext';
import type {
  AppNotification,
  NotificationCategory,
  NotificationPriority,
} from '../../types';
import { formatRelativeTime } from '../../utils/dateAndFormat';

const CATEGORIES: NotificationCategory[] = [
  'Expiration Alerts',
  'Temperature Alerts',
  'Humidity Alerts',
  'Low Stock Alerts',
  'Critical Inventory Alerts',
  'Sensor Offline Alerts',
  'FIFO Recommendations',
];

const PRIORITIES: NotificationPriority[] = ['Critical', 'High', 'Medium', 'Low'];

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useFoodGuard();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [readTab, setReadTab] = useState<'all' | 'unread'>('all');
  const [selectedNotification, setSelectedNotification] = useState<AppNotification | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notifications.filter((n) => {
      const matchRead = readTab === 'all' || !n.read;
      const matchCat = categoryFilter === 'All' || n.category === categoryFilter;
      const matchPri = priorityFilter === 'All' || n.priority === priorityFilter;
      const matchQuery =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q) ||
        (n.relatedBatchId?.toLowerCase().includes(q) ?? false) ||
        (n.zoneId?.toLowerCase().includes(q) ?? false);
      return matchRead && matchCat && matchPri && matchQuery;
    });
  }, [notifications, readTab, categoryFilter, priorityFilter, search]);

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-0.5">
            <button
              type="button"
              onClick={() => setReadTab('all')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                readTab === 'all'
                  ? 'bg-[#1B1F24] text-white'
                  : 'text-[#5C6470] hover:text-[#181B20]'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setReadTab('unread')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                readTab === 'unread'
                  ? 'bg-[#1B1F24] text-white'
                  : 'text-[#5C6470] hover:text-[#181B20]'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          disabled={unreadCount === 0}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D0D5DD] bg-white px-3 text-xs font-medium text-[#343B46] hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck className="h-3.5 w-3.5 text-[#245C3E]" />
          Mark All as Read
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-[#E4E7EC] bg-white px-4 py-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B95A5]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alert title, batch ID, zone..."
            className="h-8 w-full rounded-md border border-[#E4E7EC] bg-[#F9FAFB] pl-8 pr-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
        >
          <option value="All">All Alert Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
        >
          <option value="All">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Notifications List */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white divide-y divide-[#F2F4F7]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Bell className="h-7 w-7 text-[#98A2B3]" />
            <p className="mt-2 text-sm font-medium text-[#181B20]">No matching notifications</p>
            <p className="mt-0.5 text-xs text-[#5C6470]">
              Adjust your category, priority, or unread filters.
            </p>
          </div>
        ) : (
          filtered.map((ntf) => (
            <div
              key={ntf.id}
              className={`flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between ${
                !ntf.read ? 'bg-[#F7FAF8]' : 'bg-white'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {!ntf.read && (
                    <span className="h-2 w-2 rounded-full bg-[#245C3E]" title="Unread" />
                  )}
                  <StatusBadge label={ntf.priority} />
                  <span className="rounded bg-[#F2F4F7] px-2 py-0.5 text-[11px] font-medium text-[#475467]">
                    {ntf.category}
                  </span>
                  {ntf.zoneId && (
                    <span className="text-[11px] text-[#5C6470]">· {ntf.zoneId}</span>
                  )}
                  <span className="text-[11px] text-[#8B95A5]">
                    · {formatRelativeTime(ntf.timestamp)}
                  </span>
                </div>

                <h3 className="mt-1.5 text-sm font-semibold text-[#181B20]">{ntf.title}</h3>
                <p className="mt-0.5 text-xs text-[#5C6470]">{ntf.message}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(ntf.id, true);
                    setSelectedNotification(ntf);
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded border border-[#E4E7EC] bg-white px-2.5 text-[11px] font-medium text-[#343B46] hover:bg-[#F9FAFB]"
                >
                  <Eye className="h-3 w-3" />
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => markNotificationRead(ntf.id, !ntf.read)}
                  className="inline-flex h-7 items-center gap-1 rounded border border-[#E4E7EC] bg-white px-2.5 text-[11px] font-medium text-[#343B46] hover:bg-[#F9FAFB]"
                  title={ntf.read ? 'Mark as unread' : 'Mark as read'}
                >
                  <MailOpen className="h-3 w-3" />
                  {ntf.read ? 'Unread' : 'Read'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteNotification(ntf.id)}
                  className="inline-flex h-7 items-center rounded border border-[#E4E7EC] bg-white px-2 text-[#5C6470] hover:border-[#EAC6C6] hover:bg-[#FBF0F0] hover:text-[#A62B2B]"
                  title="Delete notification"
                  aria-label="Delete notification"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Notification Details Modal */}
      <Modal
        open={Boolean(selectedNotification)}
        onClose={() => setSelectedNotification(null)}
        title={selectedNotification?.title ?? ''}
        subtitle={
          selectedNotification
            ? `${selectedNotification.category} · ${formatRelativeTime(selectedNotification.timestamp)}`
            : ''
        }
        size="md"
        footer={
          selectedNotification && (
            <>
              <button
                type="button"
                onClick={() => {
                  deleteNotification(selectedNotification.id);
                  setSelectedNotification(null);
                }}
                className="rounded-md border border-[#EAC6C6] bg-[#FBF0F0] px-3 py-1.5 text-xs font-medium text-[#9E2A2A] hover:bg-[#F7E0E0]"
              >
                Delete Alert
              </button>
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                className="rounded-md bg-[#1B1F24] px-3.5 py-1.5 text-xs font-medium text-white"
              >
                Close
              </button>
            </>
          )
        }
      >
        {selectedNotification && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={selectedNotification.priority} />
              {selectedNotification.zoneId && (
                <span className="rounded border border-[#E4E7EC] bg-[#F9FAFB] px-2 py-0.5 font-medium text-[#343B46]">
                  Zone: {selectedNotification.zoneId}
                </span>
              )}
              {selectedNotification.relatedBatchId && (
                <span className="rounded border border-[#E4E7EC] bg-[#F9FAFB] px-2 py-0.5 font-mono text-[#343B46]">
                  Batch: {selectedNotification.relatedBatchId}
                </span>
              )}
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
                Event Description
              </p>
              <p className="mt-1 leading-relaxed text-[#181B20]">
                {selectedNotification.message}
              </p>
            </div>

            {selectedNotification.recommendedAction && (
              <div className="rounded-md border border-[#C4DFCE] bg-[#F4F9F6] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#245C3E]">
                  Recommended Operational Action
                </p>
                <p className="mt-1 text-[#181B20]">
                  {selectedNotification.recommendedAction}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
