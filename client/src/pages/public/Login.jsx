import { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import useAuth from '../../hooks/useAuth.js';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton.jsx';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 ' +
  'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:focus:border-blue-400 dark:focus:ring-blue-500/30';

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, error, isAuthenticated, homePath } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(location.state?.from || homePath, { replace: true });
    }
  }, [isAuthenticated, homePath, navigate, location]);

  const onSubmit = async (form) => {
    const result = await login(form);
    if (result.meta.requestStatus === 'fulfilled') {
      navigate(location.state?.from || homePath, { replace: true });
    }
  };

  return (
    <div className="mx-auto my-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Welcome back</h2>
      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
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

        <div>
          <label className={labelClass} htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className={inputClass}
            {...register('password', { required: 'Password is required' })}
          />
          {errors.password && <span className="mt-1 block text-sm text-red-600 dark:text-red-400">{errors.password.message}</span>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <GoogleAuthButton
        onSuccessRedirect={(user) => {
          const dest =
            user?.role === 'admin'
              ? '/admin'
              : user?.role === 'mechanic'
                ? '/mechanic'
                : location.state?.from || '/';
          navigate(dest, { replace: true });
        }}
      />

      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        No account? <Link to="/register" className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400">Create one</Link>
      </p>
    </div>
  );
}
