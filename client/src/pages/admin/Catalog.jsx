import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBrands, fetchCategories } from '../../app/slices/vehicleSlice.js';
import * as vehicleApi from '../../api/vehicleApi.js';
import { getApiError } from '../../utils/apiError.js';
import { btnPrimary, cardClass, inputClass, labelClass } from '../../utils/ui.js';

export default function Catalog() {
  const dispatch = useDispatch();
  const { brands, categories } = useSelector((s) => s.vehicles);
  const brandForm = useForm();
  const categoryForm = useForm();

  useEffect(() => {
    dispatch(fetchBrands());
    dispatch(fetchCategories());
  }, [dispatch]);

  const onBrand = async (form) => {
    try {
      await vehicleApi.createBrand({ name: form.name, logo: form.logo || undefined });
      toast.success('Brand created');
      brandForm.reset();
      dispatch(fetchBrands());
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const onCategory = async (form) => {
    try {
      await vehicleApi.createCategory({ name: form.name, description: form.description || undefined });
      toast.success('Category created');
      categoryForm.reset();
      dispatch(fetchCategories());
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">Vehicle catalog</h1>
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
        Brands and categories are required when listing a vehicle. The API supports create only — no update or delete.
      </p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={cardClass}>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Brands</h2>
          <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto text-sm text-slate-600 dark:text-slate-300">
            {brands.map((b) => (
              <li key={b._id} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-700/40">
                {b.name}
              </li>
            ))}
            {!brands.length && <li className="text-slate-400">No brands yet.</li>}
          </ul>
          <form className="mt-4 space-y-3" onSubmit={brandForm.handleSubmit(onBrand)}>
            <div>
              <label className={labelClass}>Name</label>
              <input className={inputClass} {...brandForm.register('name', { required: true, minLength: 2 })} />
            </div>
            <div>
              <label className={labelClass}>Logo URL (optional)</label>
              <input className={inputClass} placeholder="https://…" {...brandForm.register('logo')} />
            </div>
            <button type="submit" className={btnPrimary}>
              Add brand
            </button>
          </form>
        </div>

        <div className={cardClass}>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Categories</h2>
          <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto text-sm text-slate-600 dark:text-slate-300">
            {categories.map((c) => (
              <li key={c._id} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-700/40">
                {c.name}
                {c.description ? <span className="block text-xs text-slate-400">{c.description}</span> : null}
              </li>
            ))}
            {!categories.length && <li className="text-slate-400">No categories yet.</li>}
          </ul>
          <form className="mt-4 space-y-3" onSubmit={categoryForm.handleSubmit(onCategory)}>
            <div>
              <label className={labelClass}>Name</label>
              <input className={inputClass} {...categoryForm.register('name', { required: true, minLength: 2 })} />
            </div>
            <div>
              <label className={labelClass}>Description (optional)</label>
              <input className={inputClass} {...categoryForm.register('description')} />
            </div>
            <button type="submit" className={btnPrimary}>
              Add category
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
