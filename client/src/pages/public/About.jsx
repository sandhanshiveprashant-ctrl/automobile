export default function About() {
  return (
    <div className="mx-auto my-8 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-white">About the platform</h2>
      <p className="mt-3 text-slate-600 dark:text-slate-300">
        RonakAutoMobile combines a vehicle marketplace with a full garage-service booking system.
        Customers can browse and order vehicles (cart → order) and book service appointments with real
        slot availability, all under one account.
      </p>

      <h3 className="mt-6 text-lg font-semibold text-slate-800 dark:text-white">Roles</h3>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-600 dark:text-slate-300">
        <li><strong className="text-slate-800 dark:text-white">Customer</strong> — shops vehicles, books services, reviews, tracks orders.</li>
        <li><strong className="text-slate-800 dark:text-white">Mechanic</strong> — sees assigned bookings, updates status, files service records.</li>
        <li><strong className="text-slate-800 dark:text-white">Admin</strong> — inventory, orders, bookings, users and staff assignment.</li>
      </ul>

      <h3 className="mt-6 text-lg font-semibold text-slate-800 dark:text-white">Technology</h3>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        MongoDB · Express · React · Node.js — REST API with a layered backend (models → controllers →
        services) and a Vite + Redux Toolkit SPA.
      </p>
    </div>
  );
}
