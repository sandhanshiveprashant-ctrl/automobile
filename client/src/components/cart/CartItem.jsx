import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters.js';

/** One cart line with qty controls + remove. */
export default function CartItem({ item, onQty, onRemove }) {
  const vehicle = item.vehicle || {};

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800">
      <div>
        <strong className="font-semibold text-slate-800 dark:text-white">
          {vehicle.title || 'Vehicle'}
        </strong>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {formatCurrency(item.price)} each
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-lg border border-slate-300 dark:border-slate-600">
          <button
            type="button"
            onClick={() => onQty(vehicle._id, item.qty - 1)}
            aria-label="Decrease quantity"
            className="px-2.5 py-1.5 text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-300 dark:hover:text-white"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-6 text-center text-sm font-medium text-slate-700 dark:text-slate-200">
            {item.qty}
          </span>
          <button
            type="button"
            onClick={() => onQty(vehicle._id, item.qty + 1)}
            aria-label="Increase quantity"
            className="px-2.5 py-1.5 text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-300 dark:hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <strong className="text-slate-800 dark:text-white">
          {formatCurrency(item.price * item.qty)}
        </strong>

        <button
          type="button"
          onClick={() => onRemove(vehicle._id)}
          className="flex items-center gap-1.5 rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
        >
          <Trash2 className="h-4 w-4" />
          Remove
        </button>
      </div>
    </div>
  );
}
