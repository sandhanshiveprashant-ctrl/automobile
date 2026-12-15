import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarCheck } from 'lucide-react';
import * as bookingApi from '../../api/bookingApi.js';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { TableSkeleton } from '../../components/common/Skeleton.jsx';
import { getApiError } from '../../utils/apiError.js';
import { formatDate, titleCase } from '../../utils/formatters.js';
import { BOOKING_STATUSES } from '../../utils/constants.js';
import { inputClass, tableWrap, tdClass, thClass } from '../../utils/ui.js';

export default function ManageBookings() {
  const [bookings, setBookings] = useState(null);
  const [mechanics, setMechanics] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');

  const load = () =>
    bookingApi
      .fetchAllBookings(statusFilter ? { status: statusFilter } : {})
      .then((res) => setBookings(res.data.data.bookings))
      .catch((err) => {
        toast.error(getApiError(err));
        setBookings([]);
      });

  useEffect(() => {
    load();
    bookingApi.fetchMechanics().then((res) => setMechanics(res.data.data.mechanics)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleAssign = async (bookingId, mechanicId) => {
    if (!mechanicId) return;
    try {
      await bookingApi.assignMechanic(bookingId, mechanicId);
      toast.success('Mechanic assigned');
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await bookingApi.updateBookingStatus(id, status);
      toast.success(`Status updated to ${titleCase(status)}`);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Manage bookings</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Assign mechanics and update appointment statuses.
          </p>
        </div>
        <select
          className={`${inputClass} w-48`}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by booking status"
        >
          <option value="">All statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>{titleCase(s)}</option>
          ))}
        </select>
      </div>

      {bookings && bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings found"
          description={statusFilter ? 'Try clearing the status filter to view all appointments.' : 'Customer service appointments will appear here.'}
        />
      ) : (
        <div className={tableWrap}>
          {!bookings ? (
            <TableSkeleton cols={5} />
          ) : (
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/80">
                <tr>
                  <th className={thClass}>Customer</th>
                  <th className={thClass}>Service</th>
                  <th className={thClass}>Slot</th>
                  <th className={thClass}>Status</th>
                  <th className={thClass}>Mechanic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30">
                    <td className={tdClass}>
                      <div className="font-medium text-slate-900 dark:text-white">{b.user?.name || 'Customer'}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {b.vehicle?.plateNumber || '—'}
                      </div>
                    </td>
                    <td className={tdClass}>{b.service?.name || '—'}</td>
                    <td className={`${tdClass} whitespace-nowrap text-xs sm:text-sm`}>
                      {formatDate(b.date)} · {b.startTime}–{b.endTime}
                    </td>
                    <td className={tdClass}>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={b.status} />
                        <select
                          className={`${inputClass} w-36 py-1.5 text-xs`}
                          value={b.status}
                          onChange={(e) => handleStatus(b._id, e.target.value)}
                          aria-label={`Update status for ${b.user?.name || 'booking'}`}
                        >
                          {BOOKING_STATUSES.map((s) => (
                            <option key={s} value={s}>{titleCase(s)}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className={tdClass}>
                      <select
                        className={`${inputClass} w-44 py-1.5 text-xs`}
                        value={b.mechanic?._id || ''}
                        onChange={(e) => handleAssign(b._id, e.target.value)}
                        aria-label={`Assign mechanic for ${b.user?.name || 'booking'}`}
                      >
                        <option value="">Unassigned</option>
                        {mechanics.map((m) => (
                          <option key={m._id} value={m._id}>{m.name}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
