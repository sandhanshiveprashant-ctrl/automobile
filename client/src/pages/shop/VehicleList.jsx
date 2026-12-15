import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  fetchVehicles,
  fetchBrands,
  fetchCategories,
} from '../../app/slices/vehicleSlice.js';
import VehicleCard from '../../components/vehicle/VehicleCard.jsx';
import FilterBar from '../../components/vehicle/FilterBar.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import useDebounce from '../../hooks/useDebounce.js';

export default function VehicleList() {
  const dispatch = useDispatch();
  const { list, loading, page, pages, brands, categories } = useSelector((s) => s.vehicles);

  const [filters, setFilters] = useState({ search: '', brand: '', category: '', fuelType: '', sort: 'newest' });
  const [pageNum, setPageNum] = useState(1);
  const debouncedSearch = useDebounce(filters.search, 400);

  useEffect(() => {
    dispatch(fetchBrands());
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    const params = { page: pageNum, limit: 12 };
    for (const [key, val] of Object.entries({ ...filters, search: debouncedSearch })) {
      if (val) params[key] = val;
    }
    dispatch(fetchVehicles(params));
  }, [dispatch, filters, debouncedSearch, pageNum]);

  const handleFilter = (partial) => {
    setPageNum(1);
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-slate-800 dark:text-white">Vehicles for sale</h2>

      <FilterBar brands={brands} categories={categories} value={filters} onChange={handleFilter} />

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : (
        <>
          {!list.length ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500 dark:border-slate-600 dark:text-slate-400">
              No vehicles match these filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((v) => (
                <VehicleCard key={v._id} vehicle={v} />
              ))}
            </div>
          )}

          {pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPageNum(page - 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/60"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Page {page} / {pages}
              </span>
              <button
                type="button"
                disabled={page >= pages}
                onClick={() => setPageNum(page + 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/60"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
