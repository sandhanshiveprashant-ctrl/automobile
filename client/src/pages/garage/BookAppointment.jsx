import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchServices,
  fetchSlots,
  createBooking,
  clearLastBooking,
} from '../../app/slices/bookingSlice.js';
import SlotPicker from '../../components/booking/SlotPicker.jsx';
import { validateForm, required } from '../../utils/validators.js';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 ' +
  'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:focus:border-blue-400 dark:focus:ring-blue-500/30';

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300';

export default function BookAppointment() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const { services, slots, loading, error, lastBooking } = useSelector((s) => s.bookings);

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    service: params.get('service') || '',
    date: today,
    slot: '',
    plateNumber: '',
    make: '',
    model: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchServices());
    return () => dispatch(clearLastBooking());
  }, [dispatch]);

  // reload availability whenever service/day changes
  useEffect(() => {
    if (form.service && form.date) {
      dispatch(fetchSlots({ date: form.date, service: form.service }));
      setForm((f) => ({ ...f, slot: '' }));
    }
  }, [dispatch, form.service, form.date]);

  useEffect(() => {
    if (lastBooking) navigate('/my-bookings');
  }, [lastBooking, navigate]);

  const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      service: [required],
      date: [required],
      slot: [required],
      plateNumber: [required],
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;

    await dispatch(
      createBooking({
        service: form.service,
        date: form.date,
        slot: form.slot,
        vehicle: {
          plateNumber: form.plateNumber,
          make: form.make || undefined,
          model: form.model || undefined,
        },
        notes: form.notes || undefined,
      })
    );
  };

  return (
    <div className="mx-auto my-8 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-700 dark:bg-slate-800">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Book an appointment</h2>
      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Service</label>
            <select className={inputClass} value={form.service} onChange={handleChange('service')}>
              <option value="">Choose a service…</option>
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} — ₹{s.priceEstimate} (~{s.durationMins} min)
                </option>
              ))}
            </select>
            {errors.service && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.service}</span>}
          </div>

          <div>
            <label className={labelClass}>Date</label>
            <input
              type="date"
              className={inputClass}
              min={today}
              value={form.date}
              onChange={handleChange('date')}
            />
            {errors.date && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.date}</span>}
          </div>
        </div>

        <div className="mt-4">
          <label className={labelClass}>Available slots</label>
          <SlotPicker slots={slots} value={form.slot} onChange={(slot) => setForm({ ...form, slot })} />
          {errors.slot && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.slot}</span>}
        </div>

        <h3 className="mb-3 mt-6 text-lg font-semibold text-slate-800 dark:text-white">Your vehicle</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Plate number</label>
            <input className={inputClass} placeholder="GJ 01 AB 1234" value={form.plateNumber} onChange={handleChange('plateNumber')} />
            {errors.plateNumber && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.plateNumber}</span>}
          </div>
          <div>
            <label className={labelClass}>Make</label>
            <input className={inputClass} placeholder="Maruti Suzuki" value={form.make} onChange={handleChange('make')} />
          </div>
          <div>
            <label className={labelClass}>Model</label>
            <input className={inputClass} placeholder="Swift" value={form.model} onChange={handleChange('model')} />
          </div>
        </div>

        <div className="mt-4">
          <label className={labelClass}>Notes (optional)</label>
          <textarea className={inputClass} rows={3} value={form.notes} onChange={handleChange('notes')} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </div>
  );
}
