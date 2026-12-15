import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Wrench } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters.js';

/** Garage service catalog card. */
export default function ServiceCard({ service }) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      {service.image ? (
        <img
          src={service.image}
          alt={service.name}
          className="h-40 w-full rounded-xl object-cover"
        />
      ) : (
        <div className="flex h-40 w-full items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500">
          <Wrench className="h-10 w-10" />
        </div>
      )}
      <div className="flex items-start justify-between gap-3">
        <strong className="font-semibold leading-snug text-slate-900 dark:text-white">
          {service.name}
        </strong>
        <span className="shrink-0 text-lg font-extrabold tabular-nums text-blue-600 dark:text-blue-400">
          {formatCurrency(service.priceEstimate)}
        </span>
      </div>

      <p className="flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {service.description}
      </p>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-700">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300">
          <Clock className="h-3.5 w-3.5" />
          ~{service.durationMins} min
        </span>
        <Link
          to={`/book?service=${service._id}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          Book now
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
