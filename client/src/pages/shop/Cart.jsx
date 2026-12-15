import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import useCart from '../../hooks/useCart.js';
import CartItem from '../../components/cart/CartItem.jsx';
import CartSummary from '../../components/cart/CartSummary.jsx';
import Spinner from '../../components/common/Spinner.jsx';

export default function Cart() {
  const navigate = useNavigate();
  const cart = useCart();

  useEffect(() => {
    cart.load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (cart.loading && !cart.items.length) {
    return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;
  }

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-slate-800 dark:text-white">Your cart</h2>
      {cart.error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {cart.error}
        </p>
      )}

      {!cart.items.length ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-800">
          <ShoppingCart className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-slate-500 dark:text-slate-400">Your cart is empty.</p>
          <Link
            to="/vehicles"
            className="mt-4 inline-block rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            Browse vehicles
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => (
              <CartItem
                key={item.vehicle?._id}
                item={item}
                onQty={(vehicleId, qty) => cart.setQty(vehicleId, qty)}
                onRemove={(vehicleId) => cart.remove(vehicleId)}
              />
            ))}
          </div>

          <div>
            <CartSummary
              totalAmount={cart.totalAmount}
              itemCount={cart.items.length}
              loading={cart.loading}
              onCheckout={() => navigate('/checkout')}
            />
          </div>
        </div>
      )}
    </div>
  );
}
