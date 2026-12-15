import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShoppingBag, XCircle } from 'lucide-react';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { TableSkeleton } from '../../components/common/Skeleton.jsx';
import * as vehicleApi from '../../api/vehicleApi.js';
import { getApiError } from '../../utils/apiError.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';
import { btnDanger, btnPrimary, tableWrap, tdClass, thClass } from '../../utils/ui.js';

export default function MyOrders() {
  const [orders, setOrders] = useState(null);
  const [cancelId, setCancelId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = () =>
    vehicleApi
      .fetchMyOrders()
      .then((res) => setOrders(res.data.data.orders))
      .catch((err) => {
        toast.error(getApiError(err));
        setOrders([]);
      });

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await vehicleApi.cancelOrder(cancelId);
      toast.success('Order cancelled');
      setCancelId(null);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My orders</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track and manage your vehicle orders.
          </p>
        </div>
        <Link to="/vehicles" className={btnPrimary}>
          Browse vehicles
        </Link>
      </div>

      {orders && !orders.length ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders yet"
          description="When you purchase a vehicle from the showroom, your orders will appear here."
        />
      ) : (
        <div className={tableWrap}>
          {!orders ? (
            <TableSkeleton cols={6} />
          ) : (
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/80">
                <tr>
                  <th className={thClass}>Order</th>
                  <th className={thClass}>Date</th>
                  <th className={thClass}>Items</th>
                  <th className={thClass}>Total</th>
                  <th className={thClass}>Status</th>
                  <th className={`${thClass} text-right`}>Actions</th>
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
                    <td className={`${tdClass} whitespace-nowrap text-xs sm:text-sm`}>
                      {formatDate(o.createdAt)}
                    </td>
                    <td className={`${tdClass} max-w-xs truncate text-xs sm:text-sm`}>
                      {o.items.map((i) => `${i.title} ×${i.qty}`).join(', ')}
                    </td>
                    <td className={`${tdClass} font-semibold tabular-nums text-slate-900 dark:text-white`}>
                      {formatCurrency(o.totalAmount)}
                    </td>
                    <td className={tdClass}>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className={`${tdClass} text-right`}>
                      <div className="flex justify-end gap-2">
                        {['pending', 'paid'].includes(o.status) && (
                          <button
                            type="button"
                            className={`${btnDanger} text-xs`}
                            onClick={() => setCancelId(o._id)}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelId)}
        title="Cancel order"
        message="Are you sure you want to cancel this order?"
        confirmLabel="Cancel order"
        danger
        loading={cancelling}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
      />
    </div>
  );
}
