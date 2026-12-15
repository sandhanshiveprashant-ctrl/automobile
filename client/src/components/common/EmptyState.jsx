import { btnPrimary } from '../../utils/ui.js';

export default function EmptyState({ icon: Icon, title, description, action, actionLabel }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-600 dark:bg-slate-800">
      {Icon && (
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{title}</h3>
      {description && <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {action && actionLabel && (
        <button type="button" className={`${btnPrimary} mt-5`} onClick={action}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
