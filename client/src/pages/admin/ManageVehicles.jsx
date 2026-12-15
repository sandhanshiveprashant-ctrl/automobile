import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Car, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  fetchVehicles,
  fetchBrands,
  fetchCategories,
} from '../../app/slices/vehicleSlice.js';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { TableSkeleton } from '../../components/common/Skeleton.jsx';
import * as vehicleApi from '../../api/vehicleApi.js';
import { getApiError } from '../../utils/apiError.js';
import { formatCurrency, titleCase } from '../../utils/formatters.js';
import { FUEL_TYPES, TRANSMISSIONS } from '../../utils/constants.js';
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
  tableWrap,
  tdClass,
  thClass,
} from '../../utils/ui.js';

const EMPTY = {
  brand: '', category: '', title: '', description: '', price: '',
  year: '', mileage: '', fuelType: 'petrol', transmission: 'manual', stock: '1',
};

function StockBadge({ stock }) {
  const n = Number(stock) || 0;
  const tone =
    n <= 0
      ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
      : n === 1
        ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400';

  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${tone}`}>
      {n <= 0 ? 'Out of stock' : `${n} in stock`}
    </span>
  );
}

export default function ManageVehicles() {
  const dispatch = useDispatch();
  const { list, loading, brands, categories, page, pages } = useSelector((s) => s.vehicles);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [image, setImage] = useState(null);

  const load = (p = 1) => dispatch(fetchVehicles({ page: p, limit: 10 }));

  useEffect(() => {
    load();
    dispatch(fetchBrands());
    dispatch(fetchCategories());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setImage(null);
    setOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({
      brand: v.brand?._id || v.brand || '',
      category: v.category?._id || v.category || '',
      title: v.title || '',
      description: v.description || '',
      price: v.price ?? '',
      year: v.year ?? '',
      mileage: v.mileage ?? '',
      fuelType: v.fuelType || 'petrol',
      transmission: v.transmission || 'manual',
      stock: v.stock ?? 1,
    });
    setImage(null);
    setOpen(true);
  };

  const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) fd.append(k, v);
    });
    if (image) fd.append('image', image);

    try {
      if (editing) await vehicleApi.updateVehicle(editing._id, fd);
      else await vehicleApi.createVehicle(fd);
      toast.success(editing ? 'Vehicle updated' : 'Vehicle created');
      setOpen(false);
      load(page);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await vehicleApi.deleteVehicle(deleteId);
      toast.success('Vehicle deleted');
      setDeleteId(null);
      load(page);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Manage vehicles</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add, update, and track vehicle showroom inventory.
          </p>
        </div>
        <button type="button" className={btnPrimary} onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add vehicle
        </button>
      </div>

      {!loading && list.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles yet"
          description="Add your first vehicle listing to show it in the store."
          action={openNew}
          actionLabel="Add vehicle"
        />
      ) : (
        <div className={tableWrap}>
          {loading ? (
            <TableSkeleton cols={6} />
          ) : (
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/80">
                <tr>
                  <th className={thClass}>Vehicle</th>
                  <th className={thClass}>Brand</th>
                  <th className={thClass}>Category</th>
                  <th className={thClass}>Price</th>
                  <th className={thClass}>Stock</th>
                  <th className={`${thClass} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {list.map((v) => (
                  <tr key={v._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30">
                    <td className={tdClass}>
                      <div className="flex items-center gap-3">
                        {v.images?.[0] ? (
                          <img
                            src={v.images[0]}
                            alt={v.title}
                            className="h-11 w-16 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                          />
                        ) : (
                          <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400 dark:bg-slate-700">
                            <Car className="h-5 w-5" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900 dark:text-white">{v.title}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {[v.year, v.fuelType && titleCase(v.fuelType), v.transmission && titleCase(v.transmission)]
                              .filter(Boolean)
                              .join(' · ')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className={tdClass}>{v.brand?.name || '—'}</td>
                    <td className={tdClass}>
                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                        {v.category?.name || '—'}
                      </span>
                    </td>
                    <td className={`${tdClass} font-semibold tabular-nums text-slate-900 dark:text-white`}>
                      {formatCurrency(v.price)}
                    </td>
                    <td className={tdClass}>
                      <StockBadge stock={v.stock} />
                    </td>
                    <td className={`${tdClass} text-right`}>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          className={`${btnSecondary} px-3 py-1.5`}
                          onClick={() => openEdit(v)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          className={btnDanger}
                          onClick={() => setDeleteId(v._id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 dark:border-slate-700">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Page {page} of {pages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className={`${btnSecondary} px-3 py-1.5 text-xs disabled:opacity-50`}
                  disabled={page <= 1}
                  onClick={() => load(page - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  className={`${btnSecondary} px-3 py-1.5 text-xs disabled:opacity-50`}
                  disabled={page >= pages}
                  onClick={() => load(page + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={open} title={editing ? 'Edit vehicle' : 'Add vehicle'} onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Title</label>
              <input className={inputClass} value={form.title} onChange={handleChange('title')} required />
            </div>
            <div>
              <label className={labelClass}>Price (₹)</label>
              <input type="number" min="0" className={inputClass} value={form.price} onChange={handleChange('price')} required />
            </div>
            <div>
              <label className={labelClass}>Brand</label>
              <select className={inputClass} value={form.brand} onChange={handleChange('brand')} required>
                <option value="">Choose…</option>
                {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <select className={inputClass} value={form.category} onChange={handleChange('category')} required>
                <option value="">Choose…</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Year</label>
              <input type="number" className={inputClass} value={form.year} onChange={handleChange('year')} />
            </div>
            <div>
              <label className={labelClass}>Mileage (km)</label>
              <input type="number" min="0" className={inputClass} value={form.mileage} onChange={handleChange('mileage')} />
            </div>
            <div>
              <label className={labelClass}>Fuel</label>
              <select className={inputClass} value={form.fuelType} onChange={handleChange('fuelType')}>
                {FUEL_TYPES.map((f) => <option key={f} value={f}>{titleCase(f)}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Transmission</label>
              <select className={inputClass} value={form.transmission} onChange={handleChange('transmission')}>
                {TRANSMISSIONS.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Stock</label>
              <input type="number" min="0" className={inputClass} value={form.stock} onChange={handleChange('stock')} />
            </div>
            <div>
              <label className={labelClass}>Image</label>
              <input type="file" accept="image/*" className={inputClass} onChange={(e) => setImage(e.target.files[0])} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea className={inputClass} rows={3} value={form.description} onChange={handleChange('description')} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btnSecondary} onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary} disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create vehicle'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete vehicle"
        message="This vehicle will be permanently removed from the showroom."
        confirmLabel="Delete"
        danger
        loading={deleting}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
