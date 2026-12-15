import { titleCase } from '../../utils/formatters.js';

const TONES = {
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  paid: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  confirmed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  processing: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  shipped: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400',
  delivered: 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400',
  cancelled: 'bg-slate-100 text-slate-600 dark:bg-slate-600/20 dark:text-slate-300',
  no_show: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400',
  completed: 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400',
  in_progress: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  succeeded: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  failed: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400',
  refunded: 'bg-slate-100 text-slate-600 dark:bg-slate-600/20 dark:text-slate-300',
};

export default function StatusBadge({ status }) {
  if (!status) return null;
  const tone = TONES[status] || TONES.cancelled;
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>
      {titleCase(status)}
    </span>
  );
}
