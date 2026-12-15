import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Star } from 'lucide-react';
import * as reviewApi from '../../api/reviewApi.js';
import { getApiError } from '../../utils/apiError.js';
import { formatDate } from '../../utils/formatters.js';
import useAuth from '../../hooks/useAuth.js';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import { btnPrimary, inputClass } from '../../utils/ui.js';

export default function ReviewSection({ targetType, targetId }) {
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState({ reviews: [], average: 0, count: 0 });
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const { register, handleSubmit, reset } = useForm({ defaultValues: { rating: 5, comment: '' } });

  const load = () =>
    reviewApi
      .fetchReviews(targetType, targetId)
      .then((res) => setData(res.data.data))
      .catch(() => {});

  useEffect(() => {
    if (targetType && targetId) load();
  }, [targetType, targetId]);

  const mine = data.reviews.find((r) => String(r.user?._id || r.user) === String(user?._id));

  const onCreate = async (form) => {
    try {
      await reviewApi.createReview({
        targetType,
        targetId,
        rating: Number(form.rating),
        comment: form.comment || undefined,
      });
      reset({ rating: 5, comment: '' });
      toast.success('Review added');
      load();
    } catch (err) {
      toast.error(getApiError(err, 'Could not add review'));
    }
  };

  const onUpdate = async (form) => {
    try {
      await reviewApi.updateReview(editing, {
        rating: Number(form.rating),
        comment: form.comment,
      });
      setEditing(null);
      toast.success('Review updated');
      load();
    } catch (err) {
      toast.error(getApiError(err, 'Could not update review'));
    }
  };

  const onDelete = async () => {
    try {
      await reviewApi.deleteReview(deleteId);
      setDeleteId(null);
      toast.success('Review deleted');
      load();
    } catch (err) {
      toast.error(getApiError(err, 'Could not delete review'));
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Reviews</h3>
        <span className="flex items-center gap-1 rounded-full bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400">
          <Star className="h-3.5 w-3.5 fill-current" /> {data.average} · {data.count}
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {data.reviews.map((r) => {
          const isOwner = String(r.user?._id || r.user) === String(user?._id);
          const canDelete = isOwner || user?.role === 'admin';
          return (
            <div key={r._id} className="border-t border-slate-100 pt-3 first:border-0 first:pt-0 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <strong className="text-sm text-slate-800 dark:text-white">{r.user?.name || 'Customer'}</strong>
                <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                  <Star className="h-3 w-3 fill-current" /> {r.rating}
                </span>
              </div>
              <div className="text-xs text-slate-400">{formatDate(r.createdAt)}</div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.comment}</p>
              {(isOwner || canDelete) && (
                <div className="mt-2 flex gap-2">
                  {isOwner && (
                    <button
                      type="button"
                      className="text-xs font-medium text-blue-600 hover:underline"
                      onClick={() => {
                        setEditing(r._id);
                        reset({ rating: r.rating, comment: r.comment || '' });
                      }}
                    >
                      Edit
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      className="text-xs font-medium text-red-600 hover:underline"
                      onClick={() => setDeleteId(r._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {!data.reviews.length && (
          <p className="text-sm text-slate-400 dark:text-slate-500">No reviews yet.</p>
        )}
      </div>

      {isAuthenticated && (!mine || editing) && (
        <form
          className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row dark:border-slate-700"
          onSubmit={handleSubmit(editing ? onUpdate : onCreate)}
        >
          <select className={`${inputClass} sm:w-24`} {...register('rating', { required: true })}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                ★ {n}
              </option>
            ))}
          </select>
          <input className={inputClass} placeholder="Share your experience…" maxLength={1000} {...register('comment')} />
          <button type="submit" className={btnPrimary}>
            {editing ? 'Save' : 'Post'}
          </button>
        </form>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete review"
        message="This review will be permanently removed."
        confirmLabel="Delete"
        danger
        onClose={() => setDeleteId(null)}
        onConfirm={onDelete}
      />
    </div>
  );
}
