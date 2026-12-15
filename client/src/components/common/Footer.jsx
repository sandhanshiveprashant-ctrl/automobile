import { Link } from 'react-router-dom';
import { Car, Wrench } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Wrench className="h-4 w-4" />
            </span>
            RonakAutoMobile
          </div>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Buy vehicles, book garage services, and track your orders — all in one platform.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Shop</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/vehicles" className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400">Browse vehicles</Link></li>
            <li><Link to="/cart" className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400">Cart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Services</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/services" className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400">Garage services</Link></li>
            <li><Link to="/book" className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400">Book appointment</Link></li>
            <li><Link to="/my-bookings" className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400">My bookings</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Platform</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/about" className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400">About</Link></li>
            <li><Link to="/contact" className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400">Contact Us</Link></li>
            <li><Link to="/login" className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400">Login</Link></li>
            <li><Link to="/register" className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400">Create account</Link></li>
          </ul>
        </div>
      </div>

      <div className="flex items-center gap-1.5 border-t border-slate-200 px-4 py-4 text-center text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
        <Car className="ml-auto h-3.5 w-3.5" />
        <span className="mr-auto">© {new Date().getFullYear()} RonakAutoMobile — Vehicles & Service</span>
      </div>
    </footer>
  );
}
