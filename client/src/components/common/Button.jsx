const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors duration-150 ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 ' +
  'disabled:opacity-60 disabled:cursor-not-allowed';

const variants = {
  default:
    'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 ' +
    'dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-700',
  primary:
    'bg-[#2563eb] text-white shadow-sm hover:bg-[#1d4ed8] dark:bg-[#2563eb] dark:hover:bg-[#1d4ed8]',
  danger:
    'bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700',
  ghost:
    'bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700/60',
};

const sizes = {
  sm: 'text-sm px-3 py-1.5',
  md: 'text-sm px-4 py-2',
  lg: 'text-base px-5 py-2.5',
};

/** Button — variant: default | primary | danger | ghost, size: sm | md | lg, block. */
export default function Button({
  children,
  variant = 'default',
  size = 'md',
  block = false,
  className = '',
  ...props
}) {
  const classes = [base, variants[variant], sizes[size], block && 'w-full', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
