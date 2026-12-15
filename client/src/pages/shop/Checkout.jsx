import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useCart from '../../hooks/useCart.js';
import { formatCurrency } from '../../utils/formatters.js';
import { validateForm, required } from '../../utils/validators.js';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 ' +
  'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:focus:border-blue-400 dark:focus:ring-blue-500/30';

const labelClass = 'mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300';

export default function Checkout() {
  const navigate = useNavigate();
  const cart = useCart();

  const [form, setForm] = useState({
    line1: '', city: '', state: '', postalCode: '', country: 'IN', phone: '', notes: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      line1: [required], city: [required], state: [required], postalCode: [required], phone: [required],
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const result = await cart.checkout({
      shippingAddress: form,
      notes: form.notes || undefined,
    });

    if (result.meta.requestStatus === 'fulfilled') {
      const { order } = result.payload;
      navigate(`/order-success?orderId=${order._id}`);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Checkout</h2>
        {cart.error && (
          <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {cart.error}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6">
          <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-white">Shipping address</h3>

          <div className="mb-4">
            <label className={labelClass} htmlFor="line1">Address line</label>
            <input id="line1" className={inputClass} value={form.line1} onChange={handleChange('line1')} />
            {errors.line1 && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.line1}</span>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="city">City</label>
              <input id="city" className={inputClass} value={form.city} onChange={handleChange('city')} />
              {errors.city && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.city}</span>}
            </div>
            <div>
              <label className={labelClass} htmlFor="state">State</label>
              <input id="state" className={inputClass} value={form.state} onChange={handleChange('state')} />
              {errors.state && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.state}</span>}
            </div>
            <div>
              <label className={labelClass} htmlFor="postalCode">Postal code</label>
              <input id="postalCode" className={inputClass} value={form.postalCode} onChange={handleChange('postalCode')} />
              {errors.postalCode && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.postalCode}</span>}
            </div>
            <div>
              <label className={labelClass} htmlFor="phone">Phone</label>
              <input id="phone" type="tel" className={inputClass} value={form.phone} onChange={handleChange('phone')} />
              {errors.phone && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.phone}</span>}
            </div>
          </div>

          <div className="mt-4">
            <label className={labelClass} htmlFor="notes">Order notes (optional)</label>
            <textarea id="notes" rows={3} className={inputClass} value={form.notes} onChange={handleChange('notes')} />
          </div>

          <button
            type="submit"
            disabled={cart.loading || !cart.items.length}
            className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cart.loading ? 'Placing order…' : `Place order (${formatCurrency(cart.totalAmount)})`}
          </button>
        </form>
      </div>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Order items</h3>
        <div className="mt-4 space-y-3">
          {cart.items.map((item) => (
            <div key={item.vehicle?._id} className="flex justify-between gap-2 text-sm">
              <span className="text-slate-600 dark:text-slate-300">
                {item.vehicle?.title} × {item.qty}
              </span>
              <strong className="text-slate-800 dark:text-white">
                {formatCurrency(item.price * item.qty)}
              </strong>
            </div>
          ))}
          <div className="flex justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
            <strong className="text-slate-700 dark:text-slate-200">Total</strong>
            <strong className="text-blue-600 dark:text-blue-400">{formatCurrency(cart.totalAmount)}</strong>
          </div>
        </div>
      </aside>
    </div>
  );
}
