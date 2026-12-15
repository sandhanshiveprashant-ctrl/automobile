import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Spinner from '../../components/common/Spinner.jsx';
import * as bookingApi from '../../api/bookingApi.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

/** Completed service history / invoices. */
export default function ServiceHistory() {
  const [records, setRecords] = useState(null);

  useEffect(() => {
    bookingApi
      .fetchMyServiceRecords()
      .then((res) => setRecords(res.data.data.records))
      .catch(() => setRecords([]));
  }, []);

  if (!records) {
    return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;
  }

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-slate-800 dark:text-white">Service history</h2>

      {!records.length ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-800">
          <p className="text-slate-500 dark:text-slate-400">No completed services yet.</p>
          <Link
            to="/services"
            className="mt-4 inline-block rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            Book a service
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((r) => (
            <div key={r._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between gap-3">
                <strong className="font-semibold text-slate-800 dark:text-white">
                  {r.service?.name} — {r.vehicle?.plateNumber}
                </strong>
                <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400">
                  {r.invoiceNumber}
                </span>
              </div>

              <p className="mt-2 text-slate-600 dark:text-slate-300">{r.workDone}</p>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-sm dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400">
                  {formatDate(r.completedAt)}
                  {r.mechanic ? ` · Mech: ${r.mechanic.name}` : ''}
                  {r.partsUsed?.length ? ` · Parts: ${r.partsUsed.join(', ')}` : ''}
                </span>
                <strong className="text-blue-600 dark:text-blue-400">{formatCurrency(r.cost)}</strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
