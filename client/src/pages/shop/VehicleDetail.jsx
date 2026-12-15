import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { ShoppingCart } from 'lucide-react';
import { fetchVehicle } from '../../app/slices/vehicleSlice.js';
import useCart from '../../hooks/useCart.js';
import useAuth from '../../hooks/useAuth.js';
import ImageGallery from '../../components/vehicle/ImageGallery.jsx';
import ReviewSection from '../../components/reviews/ReviewSection.jsx';
import { CardSkeleton } from '../../components/common/Skeleton.jsx';
import { formatCurrency } from '../../utils/formatters.js';
import { btnPrimary } from '../../utils/ui.js';

export default function VehicleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { vehicle, loading, error } = useSelector((s) => s.vehicles);
  const { addItem, loading: cartLoading } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    dispatch(fetchVehicle(id));
  }, [dispatch, id]);

  const handleAdd = async () => {
    if (!isAuthenticated) return navigate('/login', { state: { from: `/vehicles/${id}` } });
    const result = await addItem(id, 1);
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Added to cart');
      navigate('/cart');
    } else {
      toast.error(result.payload || 'Could not add to cart');
    }
  };

  if (loading || !vehicle) {
    return (
      <div className="py-6">
        {error ? <p className="text-center text-sm text-red-600">{error}</p> : <CardSkeleton count={2} />}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <ImageGallery images={vehicle.images} alt={vehicle.title} />

      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{vehicle.title}</h2>
          <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">
            {vehicle.brand?.name} · {vehicle.category?.name} · {vehicle.year}
          </span>
        </div>

        <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{formatCurrency(vehicle.price)}</div>
        <p className="text-slate-600 dark:text-slate-300">{vehicle.description}</p>

        <div className="flex flex-wrap gap-2">
          {[vehicle.fuelType, vehicle.transmission, vehicle.mileage != null ? `${vehicle.mileage} km` : null]
            .filter(Boolean)
            .map((tag) => (
              <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                {tag}
              </span>
            ))}
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              vehicle.stock > 0
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                : 'bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400'
            }`}
          >
            {vehicle.stock > 0 ? `${vehicle.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        {vehicle.specs && Object.keys(vehicle.specs).length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-sm">
              <tbody>
                {Object.entries(vehicle.specs).map(([k, v]) => (
                  <tr key={k} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
                    <th className="bg-slate-50 px-4 py-2.5 text-left font-medium text-slate-500 dark:bg-slate-700/40 dark:text-slate-400">{k}</th>
                    <td className="px-4 py-2.5 text-slate-700 dark:text-slate-200">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button type="button" disabled={cartLoading || vehicle.stock <= 0} onClick={handleAdd} className={btnPrimary}>
          <ShoppingCart className="h-4 w-4" />
          Add to cart
        </button>

        <ReviewSection targetType="vehicle" targetId={id} />
      </div>
    </div>
  );
}
