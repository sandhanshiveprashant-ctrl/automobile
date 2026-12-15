import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import * as bookingApi from '../../api/bookingApi.js';
import { getApiError } from '../../utils/apiError.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';
import { TableSkeleton } from '../../components/common/Skeleton.jsx';
import { tableWrap, tdClass, thClass } from '../../utils/ui.js';

export default function ServiceRecords() {
  const [records, setRecords] = useState(null);

  useEffect(() => {
    bookingApi
      .fetchServiceRecords()
      .then((res) => setRecords(res.data.data.records))
      .catch((err) => {
        toast.error(getApiError(err));
        setRecords([]);
      });
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Service records</h1>
      <div className={tableWrap}>
        {!records ? (
          <TableSkeleton />
        ) : (
          <table className="w-full min-w-[720px] text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/80">
              <tr>
                <th className={thClass}>Invoice</th>
                <th className={thClass}>Service</th>
                <th className={thClass}>Vehicle</th>
                <th className={thClass}>Mechanic</th>
                <th className={thClass}>Completed</th>
                <th className={thClass}>Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {records.map((r) => (
                <tr key={r._id}>
                  <td className={tdClass}>{r.invoiceNumber}</td>
                  <td className={tdClass}>
                    {r.service?.name}
                    <div className="max-w-xs truncate text-xs text-slate-500">{r.workDone}</div>
                  </td>
                  <td className={tdClass}>{r.vehicle?.plateNumber}</td>
                  <td className={tdClass}>{r.mechanic?.name || '—'}</td>
                  <td className={tdClass}>{formatDate(r.completedAt)}</td>
                  <td className={`${tdClass} font-semibold`}>{formatCurrency(r.cost)}</td>
                </tr>
              ))}
              {!records.length && (
                <tr>
                  <td className={`${tdClass} text-slate-500`} colSpan={6}>
                    No completed jobs yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
