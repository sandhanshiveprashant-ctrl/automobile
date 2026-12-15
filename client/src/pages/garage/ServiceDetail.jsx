import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock } from 'lucide-react';
import * as bookingApi from '../../api/bookingApi.js';
import ReviewSection from '../../components/reviews/ReviewSection.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { formatCurrency } from '../../utils/formatters.js';
import { btnPrimary } from '../../utils/ui.js';

export default function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    bookingApi
      .fetchService(id)
      .then((res) => setService(res.data.data.service))
      .catch(() => setError('Service not found'));
  }, [id]);

  if (error) {
    return <p className="py-12 text-center text-sm text-red-600">{error}</p>;
  }
  if (!service) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {service.image && (
        <img src={service.image} alt="" className="h-56 w-full rounded-2xl object-cover" />
      )}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{service.name}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">{service.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {formatCurrency(service.priceEstimate)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-bold text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300">
            <Clock className="h-3.5 w-3.5" /> ~{service.durationMins} min
          </span>
        </div>
        <Link to={`/book?service=${service._id}`} className={`${btnPrimary} mt-5`}>
          Book this service
        </Link>
      </div>
      <ReviewSection targetType="service" targetId={id} />
    </div>
  );
}
