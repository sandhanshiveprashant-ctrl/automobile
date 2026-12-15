import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../app/slices/notificationSlice.js';
import { formatDateTime } from '../../utils/formatters.js';

export default function NotificationBell() {
  const dispatch = useDispatch();
  const { items, unread } = useSelector((s) => s.notifications);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) dispatch(fetchNotifications());
        }}
        className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-white"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
            <span className="text-sm font-semibold text-slate-800 dark:text-white">Notifications</span>
            {unread > 0 && (
              <button
                type="button"
                className="text-xs font-medium text-blue-600 hover:underline"
                onClick={() => dispatch(markAllNotificationsRead())}
              >
                Mark all read
              </button>
            )}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {items.map((n) => (
              <li key={n._id} className={`border-b border-slate-50 px-4 py-3 last:border-0 dark:border-slate-700 ${n.isRead ? 'opacity-60' : ''}`}>
                <p className="text-sm font-medium text-slate-800 dark:text-white">{n.title}</p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{n.message}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">{formatDateTime(n.createdAt)}</span>
                  <div className="flex gap-2">
                    {n.link && (
                      <Link to={n.link} className="text-[11px] font-medium text-blue-600" onClick={() => setOpen(false)}>
                        Open
                      </Link>
                    )}
                    {!n.isRead && (
                      <button
                        type="button"
                        className="text-[11px] font-medium text-slate-500 hover:text-slate-800"
                        onClick={() => dispatch(markNotificationRead(n._id))}
                      >
                        Read
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
            {!items.length && (
              <li className="px-4 py-8 text-center text-sm text-slate-400">No notifications yet.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
