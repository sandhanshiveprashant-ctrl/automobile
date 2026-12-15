import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';

/** Role guard — mechanic workshop access. */
export default function MechanicRoute() {
  const { isAuthenticated, isMechanic } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!isMechanic) return <Navigate to="/" replace />;
  return <Outlet />;
}
