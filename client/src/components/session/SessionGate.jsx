import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from '../../app/slices/authSlice.js';
import { fetchCart } from '../../app/slices/cartSlice.js';
import { fetchNotifications } from '../../app/slices/notificationSlice.js';
import Spinner from '../common/Spinner.jsx';

/** Restore JWT session, then load cart + notifications for signed-in users. */
export default function SessionGate({ children }) {
  const dispatch = useDispatch();
  const token = useSelector((s) => s.auth.token);
  const user = useSelector((s) => s.auth.user);
  const [ready, setReady] = useState(!token);

  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setReady(true);
      return undefined;
    }
    dispatch(fetchMe()).finally(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [dispatch, token]);

  useEffect(() => {
    if (!user) return;
    dispatch(fetchCart());
    dispatch(fetchNotifications());
  }, [dispatch, user]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Spinner size="lg" />
      </div>
    );
  }

  return children;
}
