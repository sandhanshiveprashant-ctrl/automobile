import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { loginUser, googleLoginUser, registerUser, logoutUser } from '../app/slices/authSlice.js';

/** Auth state + actions in one hook. */
export default function useAuth() {
  const dispatch = useDispatch();
  const { user, token, loading, error } = useSelector((state) => state.auth);

  const login = useCallback((payload) => dispatch(loginUser(payload)), [dispatch]);
  const googleLogin = useCallback((credential) => dispatch(googleLoginUser(credential)), [dispatch]);
  const register = useCallback((payload) => dispatch(registerUser(payload)), [dispatch]);
  const logout = useCallback(() => dispatch(logoutUser()), [dispatch]);

  const isMechanic = user?.role === 'mechanic';
  const isAdmin = user?.role === 'admin';
  const homePath = isAdmin ? '/admin' : isMechanic ? '/mechanic' : '/';

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated: Boolean(user),
    isMechanic,
    isAdmin,
    homePath,
    login,
    googleLogin,
    register,
    logout,
  };
}
