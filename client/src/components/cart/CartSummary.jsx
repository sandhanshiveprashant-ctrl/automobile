import { formatCurrency } from '../../utils/formatters.js';

/** Totals + checkout CTA. */
export default function CartSummary({ totalAmount, itemCount, loading, onCheckout }) {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Summary</h3>

      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">Items</span>
          <span className="text-slate-700 dark:text-slate-200">{itemCount}</span>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
          <span className="text-slate-500 dark:text-slate-400">Total</span>
          <strong className="text-blue-600 dark:text-blue-400">{formatCurrency(totalAmount)}</strong>
        </div>
      </div>

      <button
        type="button"
        disabled={loading || itemCount === 0}
        onClick={onCheckout}
        className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Proceed to Checkout
      </button>
    </aside>
  );
}
