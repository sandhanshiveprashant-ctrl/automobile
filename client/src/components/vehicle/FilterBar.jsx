import { Search } from 'lucide-react';
import { FUEL_TYPES } from '../../utils/constants.js';

const controlClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 ' +
  'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:focus:border-blue-400 dark:focus:ring-blue-500/30';

/**
 * Store filters — dumb controlled component.
 * Parent owns `value` and decides how to fetch (use useDebounce for search).
 * Calls onChange(partial) on every control change.
 */
export default function FilterBar({ brands, categories, value, onChange }) {
  const handle = (key) => (e) => onChange({ [key]: e.target.value });

  return (
    <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <div className="relative lg:col-span-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          className={`${controlClass} pl-9`}
          placeholder="Search vehicles…"
          value={value.search || ''}
          onChange={handle('search')}
        />
      </div>

      <select className={controlClass} value={value.brand || ''} onChange={handle('brand')}>
        <option value="">All brands</option>
        {brands.map((b) => (
          <option key={b._id} value={b._id}>{b.name}</option>
        ))}
      </select>

      <select className={controlClass} value={value.category || ''} onChange={handle('category')}>
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>{c.name}</option>
        ))}
      </select>

      <select className={controlClass} value={value.fuelType || ''} onChange={handle('fuelType')}>
        <option value="">Any fuel</option>
        {FUEL_TYPES.map((f) => (
          <option key={f} value={f}>{f}</option>
        ))}
      </select>

      <select className={controlClass} value={value.sort || 'newest'} onChange={handle('sort')}>
        <option value="newest">Newest</option>
        <option value="price_asc">Price ↑</option>
        <option value="price_desc">Price ↓</option>
        <option value="year_desc">Year ↓</option>
      </select>
    </div>
  );
}
