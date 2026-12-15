import { Link } from 'react-router-dom';
import { ArrowRight, Car } from 'lucide-react';
import { formatCurrency, titleCase } from '../../utils/formatters.js';

export default function VehicleCard({ vehicle }) {
  const imageUrl = vehicle.images?.[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      <Link to={`/vehicles/${vehicle._id}`} className="relative block overflow-hidden bg-slate-100 dark:bg-slate-700">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={vehicle.title}
            className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex aspect-[16/10] w-full items-center justify-center text-slate-400">
            <Car className="h-10 w-10" />
          </div>
        )}
        {vehicle.year && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
            {vehicle.year}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/vehicles/${vehicle._id}`}
            className="font-semibold leading-snug text-slate-900 transition-colors hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
          >
            {vehicle.title}
          </Link>
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          {[
            vehicle.brand?.name,
            vehicle.category?.name,
            vehicle.fuelType && titleCase(vehicle.fuelType),
            vehicle.transmission && titleCase(vehicle.transmission),
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>

        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-lg font-bold tabular-nums text-blue-600 dark:text-blue-400">
            {formatCurrency(vehicle.price)}
          </span>
          {vehicle.stock <= 0 ? (
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              Out of stock
            </span>
          ) : (
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              {vehicle.stock} available
            </span>
          )}
        </div>

        <div className="mt-auto pt-3">
          <Link
            to={`/vehicles/${vehicle._id}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            View details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
