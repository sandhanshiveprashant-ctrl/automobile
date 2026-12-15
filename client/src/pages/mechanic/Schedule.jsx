import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { CalendarClock } from 'lucide-react';
import * as bookingApi from '../../api/bookingApi.js';
import { getApiError } from '../../utils/apiError.js';
import { formatDate } from '../../utils/formatters.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { TableSkeleton } from '../../components/common/Skeleton.jsx';
import Modal from '../../components/common/Modal.jsx';
import { btnPrimary, btnSecondary, inputClass, labelClass, tableWrap, tdClass, thClass } from '../../utils/ui.js';

const WORK_STATUSES = ['confirmed', 'in_progress', 'cancelled', 'no_show'];

export default function Schedule() {
  const [bookings, setBookings] = useState(null);
  const [completeId, setCompleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { workDone: '', partsUsed: '', cost: '' },
  });

  const load = () =>
    bookingApi
      .fetchMySchedule()
      .then((res) => setBookings(res.data.data.bookings))
      .catch((err) => {
        toast.error(getApiError(err));
        setBookings([]);
      });

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (id, status) => {
    try {
      await bookingApi.updateBookingStatus(id, status);
      toast.success(`Marked ${status.replace('_', ' ')}`);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const onComplete = async (form) => {
    setSaving(true);
    try {
      const parts = form.partsUsed
        ? form.partsUsed.split(',').map((p) => p.trim()).filter(Boolean)
        : [];
      await bookingApi.completeService(completeId, {
        workDone: form.workDone,
        partsUsed: parts,
        cost: form.cost === '' ? undefined : Number(form.cost),
      });
      toast.success('Service completed');
      setCompleteId(null);
      reset();
      load();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (!bookings) {
    return (
      <div className={tableWrap}>
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">My schedule</h1>

      {!bookings.length ? (
        <EmptyState
          icon={CalendarClock}
          title="No assignments yet"
          description="When an admin assigns you a booking, it will appear here."
        />
      ) : (
        <div className={tableWrap}>
          <table className="w-full min-w-[720px] text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/80">
              <tr>
                <th className={thClass}>Customer</th>
                <th className={thClass}>Service</th>
                <th className={thClass}>Slot</th>
                <th className={thClass}>Vehicle</th>
                <th className={thClass}>Status</th>
                <th className={thClass} />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30">
                  <td className={tdClass}>
                    <div className="font-medium">{b.user?.name}</div>
                    <div className="text-xs text-slate-500">{b.user?.phone || b.user?.email}</div>
                  </td>
                  <td className={tdClass}>{b.service?.name}</td>
                  <td className={`${tdClass} whitespace-nowrap`}>
                    {formatDate(b.date)} · {b.startTime}–{b.endTime}
                  </td>
                  <td className={tdClass}>
                    {b.vehicle?.plateNumber}
                    <div className="text-xs text-slate-500">
                      {[b.vehicle?.make, b.vehicle?.model].filter(Boolean).join(' ')}
                    </div>
                  </td>
                  <td className={tdClass}>
                    {['completed', 'cancelled'].includes(b.status) ? (
                      <StatusBadge status={b.status} />
                    ) : (
                      <select
                        className={`${inputClass} w-40`}
                        value={b.status === 'pending' ? 'confirmed' : b.status}
                        onChange={(e) => handleStatus(b._id, e.target.value)}
                      >
                        {b.status === 'pending' && <option value="pending">Pending</option>}
                        {WORK_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className={tdClass}>
                    {!['completed', 'cancelled'].includes(b.status) && (
                      <button
                        type="button"
                        className={btnPrimary}
                        onClick={() => {
                          reset({ workDone: '', partsUsed: '', cost: b.totalAmount || '' });
                          setCompleteId(b._id);
                        }}
                      >
                        Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(completeId)} title="Complete service" onClose={() => setCompleteId(null)}>
        <form onSubmit={handleSubmit(onComplete)} className="space-y-4">
          <div>
            <label className={labelClass}>Work done</label>
            <textarea
              className={inputClass}
              rows={4}
              {...register('workDone', { required: true, minLength: 3 })}
            />
          </div>
          <div>
            <label className={labelClass}>Parts used (comma separated)</label>
            <input className={inputClass} placeholder="Oil filter, spark plugs" {...register('partsUsed')} />
          </div>
          <div>
            <label className={labelClass}>Cost (₹)</label>
            <input type="number" min="0" className={inputClass} {...register('cost')} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnSecondary} onClick={() => setCompleteId(null)}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary} disabled={saving}>
              {saving ? 'Saving…' : 'File record'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
