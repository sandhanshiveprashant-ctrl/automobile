import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth.js';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function GoogleAuthButton({ label = 'or continue with', onSuccessRedirect }) {
  const { googleLogin } = useAuth();
  const { theme } = useTheme();

  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return null;

  const handleSuccess = async ({ credential }) => {
    if (!credential) {
      toast.error('Google did not return a credential');
      return;
    }
    const result = await googleLogin(credential);
    if (result.meta.requestStatus === 'fulfilled' && onSuccessRedirect) {
      onSuccessRedirect(result.payload?.user);
    }
  };

  return (
    <div className="mt-5">
      <div className="relative mb-4 flex items-center">
        <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
        <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
      </div>
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() => toast.error('Google Sign-In failed')}
          theme={theme === 'dark' ? 'filled_black' : 'outline'}
          shape="pill"
          size="large"
          width="360"
        />
      </div>
    </div>
  );
}

