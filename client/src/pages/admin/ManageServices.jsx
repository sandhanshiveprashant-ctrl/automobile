import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import * as bookingApi from '../../api/bookingApi.js';
import { getApiError } from '../../utils/apiError.js';
import { formatCurrency } from '../../utils/formatters.js';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { TableSkeleton } from '../../components/common/Skeleton.jsx';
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

export default function ManageServices() {
  const [services, setServices] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [image, setImage] = useState(null);
  const { register, handleSubmit, reset } = useForm();

  const load = () =>
    bookingApi
      .fetchServices()
      .then((res) => setServices(res.data.data.services))
      .catch((err) => {
        toast.error(getApiError(err));
        setServices([]);
      });

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setImage(null);
    reset({ name: '', description: '', priceEstimate: '', durationMins: 60, isActive: true });
    setOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setImage(null);
    reset({
      name: s.name,
      description: s.description || '',
      priceEstimate: s.priceEstimate,
      durationMins: s.durationMins,
      isActive: s.isActive,
    });
    setOpen(true);
  };

  const onSubmit = async (form) => {
    const fd = new FormData();
    fd.append('name', form.name);
    if (form.description) fd.append('description', form.description);
    fd.append('priceEstimate', form.priceEstimate);
    if (form.durationMins) fd.append('durationMins', form.durationMins);
    fd.append('isActive', form.isActive ? 'true' : 'false');
    if (image) fd.append('image', image);

    try {
      if (editing) await bookingApi.updateService(editing._id, fd);
      else await bookingApi.createService(fd);
      toast.success(editing ? 'Service updated' : 'Service created');
      setOpen(false);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const onDelete = async () => {
    try {
      await bookingApi.deleteService(deleteId);
      toast.success('Service deactivated');
      setDeleteId(null);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Garage services</h1>
        <button type="button" className={btnPrimary} onClick={openNew}>
          Add service
        </button>
      </div>

      <div className={tableWrap}>
        {!services ? (
          <TableSkeleton />
        ) : (
          <table className="w-full min-w-[640px] text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/80">
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Estimate</th>
                <th className={thClass}>Duration</th>
                <th className={thClass} />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {services.map((s) => (
                <tr key={s._id}>
                  <td className={tdClass}>
                    <div className="font-medium">{s.name}</div>
                    <div className="max-w-sm truncate text-xs text-slate-500">{s.description}</div>
                  </td>
                  <td className={tdClass}>{formatCurrency(s.priceEstimate)}</td>
                  <td className={tdClass}>{s.durationMins} min</td>
                  <td className={`${tdClass} text-right`}>
                    <div className="flex justify-end gap-2">
                      <button type="button" className={btnSecondary} onClick={() => openEdit(s)}>
                        Edit
                      </button>
                      <button type="button" className={btnDanger} onClick={() => setDeleteId(s._id)}>
                        Deactivate
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!services.length && (
                <tr>
                  <td className={`${tdClass} text-slate-500`} colSpan={4}>
                    No active services. Add one to populate the public catalog.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={open} title={editing ? 'Edit service' : 'Add service'} onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className={labelClass}>Name</label>
            <input className={inputClass} {...register('name', { required: true, minLength: 2 })} />
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea className={inputClass} rows={3} {...register('description')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Price estimate (₹)</label>
              <input type="number" min="0" className={inputClass} {...register('priceEstimate', { required: true })} />
            </div>
            <div>
              <label className={labelClass}>Duration (mins)</label>
              <input type="number" min="15" max="480" className={inputClass} {...register('durationMins')} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Image</label>
            {editing?.image && !image && (
              <img
                src={editing.image}
                alt={editing.name}
                className="mb-3 h-32 w-full rounded-xl border border-slate-200 object-cover dark:border-slate-700"
              />
            )}
            <input type="file" accept="image/*" className={inputClass} onChange={(e) => setImage(e.target.files[0])} />
          </div>
          <button type="submit" className={`${btnPrimary} w-full`}>
            {editing ? 'Save changes' : 'Create service'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Deactivate service"
        message="The service will be hidden from the public catalog (soft delete)."
        confirmLabel="Deactivate"
        danger
        onClose={() => setDeleteId(null)}
        onConfirm={onDelete}
      />
    </div>
  );
}
