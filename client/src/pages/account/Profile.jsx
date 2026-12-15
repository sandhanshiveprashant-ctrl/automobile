import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { Bell, Check, CheckCheck, Shield, User } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import * as authApi from '../../api/authApi.js';
import { fetchMe } from '../../app/slices/authSlice.js';
import { getApiError } from '../../utils/apiError.js';
import { formatDate, titleCase } from '../../utils/formatters.js';
import { btnPrimary, btnSecondary, cardClass, inputClass, labelClass } from '../../utils/ui.js';

/** Profile + in-app notifications. */
export default function Profile() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    setForm({ name: user?.name || '', phone: user?.phone || '' });
  }, [user?.name, user?.phone]);

  const loadNotifications = () =>
    authApi
      .fetchNotifications()
      .then((res) => {
        setNotifications(res.data.data.notifications);
        setUnread(res.data.data.unread);
      })
      .catch(() => {});

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authApi.updateProfile({
        name: form.name,
        phone: form.phone || undefined,
      });
      await dispatch(fetchMe());
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRead = async (id) => {
    try {
      await authApi.markNotificationRead(id);
      loadNotifications();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleReadAll = async () => {
    try {
      await authApi.markAllNotificationsRead();
      toast.success('All notifications marked read');
      loadNotifications();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Account settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your profile details and view recent notifications.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={cardClass}>
          <div className="mb-6 flex items-center gap-4 border-b border-slate-100 pb-5 dark:border-slate-700">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full border border-slate-200 object-cover dark:border-slate-700"
              />
            ) : (
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-50 text-base font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                {initials || <User className="h-6 w-6" />}
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold text-slate-900 dark:text-white">
                  {user?.name || 'User'}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                  <Shield className="h-3 w-3" />
                  {titleCase(user?.role || 'customer')}
                </span>
              </div>
              <p className="truncate text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className={labelClass} htmlFor="profile-name">Name</label>
              <input
                id="profile-name"
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                minLength={2}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="profile-phone">Phone</label>
              <input
                id="profile-phone"
                className={inputClass}
                placeholder="+91 90000 00000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <button type="submit" className={btnPrimary} disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </div>

        <div className={cardClass}>
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <Bell className="h-4 w-4" />
              </span>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Notifications</h2>
              {unread > 0 && (
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
                  {unread}
                </span>
              )}
            </div>
            {unread > 0 && (
              <button
                type="button"
                className={`${btnSecondary} px-3 py-1.5 text-xs`}
                onClick={handleReadAll}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {!notifications.length ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-700">
                <Bell className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No notifications yet</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Updates about your bookings and orders will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700">
              {notifications.map((n) => (
                <li
                  key={n._id}
                  className={`flex items-start justify-between gap-3 py-3 transition-opacity ${
                    n.isRead ? 'opacity-60' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />}
                      <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                        {n.title}
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {n.message} · {formatDate(n.createdAt)}
                    </p>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      className={`${btnSecondary} shrink-0 px-2.5 py-1 text-xs`}
                      onClick={() => handleRead(n._id)}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Read
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
