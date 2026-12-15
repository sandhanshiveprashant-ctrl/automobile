import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CalendarPlus } from 'lucide-react';
import { fetchMyBookings, cancelBooking } from '../../app/slices/bookingSlice.js';
import Spinner from '../../components/common/Spinner.jsx';
import { formatDate, titleCase } from '../../utils/formatters.js';
import { STATUS_TONE } from '../../utils/constants.js';

export default function MyBookings() {
  const dispatch = useDispatch();
  const { bookings, loading } = useSelector((s) => s.bookings);

  useEffect(() => {
    dispatch(fetchMyBookings());
  }, [dispatch]);

  if (loading && !bookings.length) {
    return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">My bookings</h2>
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <CalendarPlus className="h-4 w-4" /> New booking
        </Link>
      </div>

      {!bookings.length ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-800">
          <p className="text-slate-500 dark:text-slate-400">No bookings yet.</p>
          <Link
            to="/services"
            className="mt-4 inline-block rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            Browse services
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800"
            >
              <div>
                <strong className="font-semibold text-slate-800 dark:text-white">{b.service?.name}</strong>
                <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {formatDate(b.date)} · {b.startTime}–{b.endTime} · {b.vehicle?.plateNumber}
                  {b.mechanic ? ` · Mech: ${b.mechanic.name}` : ''}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_TONE[b.status] || 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
                  {titleCase(b.status)}
                </span>
                {['pending', 'confirmed'].includes(b.status) && (
                  <button
                    type="button"
                    onClick={() => dispatch(cancelBooking(b._id))}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
