import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Car, LogOut, Menu, Moon, ShoppingCart, Sun, User, Wrench, X } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import useCart from '../../hooks/useCart.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import NotificationBell from '../notifications/NotificationBell.jsx';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive
    ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-white'
  }`;

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isMechanic, logout } = useAuth();
  const { count } = useCart();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Wrench className="h-4 w-4" />
          </span>
          RonakAutoMobile
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/vehicles" className={linkClass}>
            <span className="flex items-center gap-1.5"><Car className="h-4 w-4" />Vehicles</span>
          </NavLink>
          <NavLink to="/services" className={linkClass}>Garage Services</NavLink>
          <NavLink to="/contact" className={linkClass}>Contact Us</NavLink>
          {isAuthenticated && !isMechanic && <NavLink to="/my-bookings" className={linkClass}>My Bookings</NavLink>}
          {isAuthenticated && !isMechanic && <NavLink to="/account/orders" className={linkClass}>My Orders</NavLink>}
          {isMechanic && <NavLink to="/mechanic" className={linkClass}>Workshop</NavLink>}
          {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            title="Toggle theme"
            aria-label="Toggle theme"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-white"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          {isAuthenticated && <span className="md:hidden"><NotificationBell /></span>}

          {isAuthenticated ? (
            <div className="hidden items-center gap-1.5 md:flex">
              <NotificationBell />
              {!isMechanic && (
                <Link to="/cart" className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-white">
                  <ShoppingCart className="h-5 w-5" />
                  {count > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">
                      {count}
                    </span>
                  )}
                </Link>
              )}
              <Link
                to="/account/profile"
                className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700/60"
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4" />
                )}
                {user?.name?.split(' ')[0]}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-red-600 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-red-400"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700/60">
                Login
              </Link>
              <Link to="/register" className="rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700">
                Sign up
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-700/60"
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 md:hidden dark:border-slate-700 dark:bg-slate-900">
          <nav className="flex flex-col gap-1">
            <NavLink to="/vehicles" className={linkClass} onClick={close}>Vehicles</NavLink>
            <NavLink to="/services" className={linkClass} onClick={close}>Garage Services</NavLink>
            <NavLink to="/contact" className={linkClass} onClick={close}>Contact Us</NavLink>
            {isAuthenticated && !isMechanic && <NavLink to="/my-bookings" className={linkClass} onClick={close}>My Bookings</NavLink>}
            {isAuthenticated && !isMechanic && <NavLink to="/account/orders" className={linkClass} onClick={close}>My Orders</NavLink>}
            {isMechanic && <NavLink to="/mechanic" className={linkClass} onClick={close}>Workshop</NavLink>}
            {isAdmin && <NavLink to="/admin" className={linkClass} onClick={close}>Admin</NavLink>}
          </nav>

          <div className="mt-3 flex flex-col gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
            {isAuthenticated ? (
              <>
                {!isMechanic && (
                  <Link to="/cart" className="rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700 dark:border-slate-600 dark:text-slate-200" onClick={close}>
                    Cart {count > 0 && `(${count})`}
                  </Link>
                )}
                <Link to="/account/profile" className="rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700 dark:border-slate-600 dark:text-slate-200" onClick={close}>
                  Profile
                </Link>
                <button type="button" onClick={() => { logout(); close(); }} className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-600 dark:border-red-500/50 dark:text-red-400">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700 dark:border-slate-600 dark:text-slate-200" onClick={close}>
                  Login
                </Link>
                <Link to="/register" className="rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white" onClick={close}>
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
