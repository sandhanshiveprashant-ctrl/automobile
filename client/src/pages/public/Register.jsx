import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import useAuth from '../../hooks/useAuth.js';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton.jsx';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 ' +
  'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:focus:border-blue-400 dark:focus:ring-blue-500/30';

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300';

export default function Register() {
  const navigate = useNavigate();
  const { register: authRegister, loading, error, isAuthenticated } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const onSubmit = async (form) => {
    const result = await authRegister({
      name: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone || undefined,
    });
    if (result.meta.requestStatus === 'fulfilled') navigate('/', { replace: true });
  };

  return (
    <div className="mx-auto my-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Create account</h2>
      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <div>
          <label className={labelClass} htmlFor="name">Name</label>
          <input
            id="name"
            autoComplete="name"
            className={inputClass}
            {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name is too short' } })}
          />
          {errors.name && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.name.message}</span>}
        </div>

        <div>
          <label className={labelClass} htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={inputClass}
            {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' } })}
          />
          {errors.email && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.email.message}</span>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })}
            />
            {errors.password && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.password.message}</span>}
          </div>
          <div>
            <label className={labelClass} htmlFor="confirm">Confirm</label>
            <input
              id="confirm"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              {...register('confirm', { required: 'Confirm your password', validate: (v, form) => v === form.password || 'Passwords do not match' })}
            />
            {errors.confirm && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.confirm.message}</span>}
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="phone">Phone (optional)</label>
          <input id="phone" type="tel" autoComplete="tel" className={inputClass} {...register('phone')} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Creating…' : 'Create account'}
        </button>
      </form>

      <GoogleAuthButton
        label="or sign up with"
        onSuccessRedirect={(user) => {
          const dest = user?.role === 'admin' ? '/admin' : user?.role === 'mechanic' ? '/mechanic' : '/';
          navigate(dest, { replace: true });
        }}
      />

      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        Already registered? <Link to="/login" className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400">Sign in</Link>
      </p>
    </div>
  );
}
