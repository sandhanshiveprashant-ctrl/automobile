import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import Spinner from '../../components/common/Spinner.jsx';
import api from '../../api/axios.js';
import { formatCurrency, formatDate, titleCase } from '../../utils/formatters.js';
import { STATUS_TONE } from '../../utils/constants.js';

export default function OrderSuccess() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!orderId) {
      setError('Missing order reference');
      return;
    }
    api
      .get(`/orders/${orderId}`)
      .then((res) => setOrder(res.data.data.order))
      .catch(() => setError('Order not found'));
  }, [orderId]);

  if (error) {
    return <p className="my-10 rounded-lg bg-red-50 px-4 py-3 text-center text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">{error}</p>;
  }
  if (!order) {
    return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;
  }

  return (
    <div className="mx-auto my-8 w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-8 w-8 text-emerald-500" />
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Order placed!</h2>
      </div>

      <p className="mt-3 text-slate-500 dark:text-slate-400">
        Thanks — order <strong className="text-slate-700 dark:text-slate-200">{order._id}</strong>{' '}
        was created on {formatDate(order.createdAt)}.
      </p>

      <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700">
        {order.items.map((item) => (
          <div key={item.title} className="flex justify-between gap-2 text-sm">
            <span className="text-slate-600 dark:text-slate-300">{item.title} × {item.qty}</span>
            <strong className="text-slate-800 dark:text-white">{formatCurrency(item.price * item.qty)}</strong>
          </div>
        ))}
        <div className="flex justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
          <span className={`text-sm font-medium ${STATUS_TONE[order.status] || ''}`}>{titleCase(order.status)}</span>
          <strong className="text-blue-600 dark:text-blue-400">{formatCurrency(order.totalAmount)}</strong>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/account/orders" className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700">
          My orders
        </Link>
        <Link to="/vehicles" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700/60">
          Keep shopping
        </Link>
      </div>
    </div>
  );
}
