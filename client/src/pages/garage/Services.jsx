import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Wrench } from 'lucide-react';
import { fetchServices } from '../../app/slices/bookingSlice.js';
import ServiceCard from '../../components/booking/ServiceCard.jsx';
import Spinner from '../../components/common/Spinner.jsx';

/** Garage service catalog. */
export default function Services() {
  const dispatch = useDispatch();
  const { services, loading } = useSelector((s) => s.bookings);

  useEffect(() => {
    dispatch(fetchServices());
  }, [dispatch]);

  return (
    <div>
      <div className="mb-5 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          <Wrench className="h-5 w-5" />
        </span>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Garage services</h2>
      </div>
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
        Transparent estimates, real-time slot availability, trusted mechanics.
      </p>

      {loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => <ServiceCard key={s._id} service={s} />)}
          {!services.length && <p className="text-slate-500 dark:text-slate-400">No services available yet.</p>}
        </div>
      )}
    </div>
  );
}
