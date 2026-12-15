import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ShoppingCart } from 'lucide-react';
import * as vehicleApi from '../../api/vehicleApi.js';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { TableSkeleton } from '../../components/common/Skeleton.jsx';
import { getApiError } from '../../utils/apiError.js';
import { formatCurrency, formatDate, titleCase } from '../../utils/formatters.js';
import { ORDER_STATUSES } from '../../utils/constants.js';
import { inputClass, tableWrap, tdClass, thClass } from '../../utils/ui.js';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const load = () =>
    vehicleApi
      .fetchAllOrders(statusFilter ? { status: statusFilter } : {})
      .then((res) => setOrders(res.data.data.orders))
      .catch((err) => {
        toast.error(getApiError(err));
        setOrders([]);
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleStatus = async (id, status) => {
    try {
      await vehicleApi.updateOrderStatus(id, status);
      toast.success(`Order marked ${titleCase(status)}`);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Orders</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track vehicle purchases and update fulfillment statuses.
          </p>
        </div>
        <select
          className={`${inputClass} w-48`}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter orders by status"
        >
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{titleCase(s)}</option>
          ))}
        </select>
      </div>

      {orders && orders.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="No orders found"
          description={statusFilter ? 'Try clearing the status filter to view all orders.' : 'Customer vehicle orders will appear here.'}
        />
      ) : (
        <div className={tableWrap}>
          {!orders ? (
            <TableSkeleton cols={6} />
          ) : (
            <table className="w-full min-w-[800px] text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/80">
                <tr>
                  <th className={thClass}>Order</th>
                  <th className={thClass}>Customer</th>
                  <th className={thClass}>Items</th>
                  <th className={thClass}>Total</th>
                  <th className={thClass}>Status</th>
                  <th className={thClass}>Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30">
                    <td className={tdClass}>
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                        #{o._id.slice(-8)}
                      </span>
                    </td>
                    <td className={tdClass}>
                      <div className="font-medium text-slate-900 dark:text-white">{o.user?.name || 'Customer'}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{o.user?.email}</div>
                    </td>
                    <td className={`${tdClass} max-w-xs truncate text-xs sm:text-sm`}>
                      {o.items.map((i) => `${i.title} ×${i.qty}`).join(', ')}
                    </td>
                    <td className={`${tdClass} font-semibold tabular-nums text-slate-900 dark:text-white`}>
                      {formatCurrency(o.totalAmount)}
                    </td>
                    <td className={tdClass}>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={o.status} />
                        <select
                          className={`${inputClass} w-32 py-1.5 text-xs`}
                          value={o.status}
                          onChange={(e) => handleStatus(o._id, e.target.value)}
                          aria-label={`Update status for order ${o._id.slice(-8)}`}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>{titleCase(s)}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className={`${tdClass} whitespace-nowrap text-xs sm:text-sm`}>{formatDate(o.createdAt)}</td>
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
