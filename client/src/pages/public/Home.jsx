import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight } from 'lucide-react';
import { fetchVehicles } from '../../app/slices/vehicleSlice.js';
import VehicleCard from '../../components/vehicle/VehicleCard.jsx';
import ServiceCard from '../../components/booking/ServiceCard.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { fetchServices } from '../../app/slices/bookingSlice.js';

export default function Home() {
  const dispatch = useDispatch();
  const { list: vehicles, loading } = useSelector((s) => s.vehicles);
  const { services } = useSelector((s) => s.bookings);

  useEffect(() => {
    dispatch(fetchVehicles({ limit: 3, sort: 'newest' }));
    dispatch(fetchServices());
  }, [dispatch]);

  return (
    <div>
      <section className="mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 px-6 py-14 text-white sm:px-12 sm:py-20">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Buy vehicles. Book garage services.
          </h1>
          <p className="mt-4 text-base text-blue-100 sm:text-lg">
            One platform for the whole journey — shop certified vehicles with transparent pricing,
            then keep them running with trusted mechanics and easy online booking.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/vehicles"
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition-colors hover:bg-blue-50"
            >
              Browse vehicles
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Book a service <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Featured vehicles</h2>
        <Link to="/vehicles" className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400">
          See all →
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      ) : vehicles.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <VehicleCard key={v._id} vehicle={v} />
          ))}
        </div>
      ) : (
        <p className="text-slate-500 dark:text-slate-400">No vehicles published yet.</p>
      )}

      <div className="mb-5 mt-12 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          Popular garage services
        </h2>
        <Link to="/services" className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400">
          See all →
        </Link>
      </div>
      {services.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 3).map((s) => (
            <ServiceCard key={s._id} service={s} />
          ))}
        </div>
      ) : (
        <p className="text-slate-500 dark:text-slate-400">Service catalog coming soon.</p>
      )}
    </div>
  );
}
