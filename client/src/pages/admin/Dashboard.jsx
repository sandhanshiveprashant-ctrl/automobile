import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarCheck,
  Car,
  ClipboardList,
  DollarSign,
  ShieldCheck,
  ShoppingCart,
  Users,
  Wrench,
} from 'lucide-react';
import Spinner from '../../components/common/Spinner.jsx';
import * as vehicleApi from '../../api/vehicleApi.js';
import { formatCurrency, formatDate, titleCase } from '../../utils/formatters.js';

/* ------------------------------------------------------------------ */
/* Status -> Tailwind color (light + dark)                             */
/* ------------------------------------------------------------------ */
const STATUS_COLORS = {
  pending: { dot: 'bg-amber-500', bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  paid: { dot: 'bg-emerald-500', bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  confirmed: { dot: 'bg-emerald-500', bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  processing: { dot: 'bg-blue-500', bar: 'bg-blue-500', text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10' },
  shipped: { dot: 'bg-violet-500', bar: 'bg-violet-500', text: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-500/10' },
  delivered: { dot: 'bg-green-500', bar: 'bg-green-500', text: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-500/10' },
  cancelled: { dot: 'bg-slate-400', bar: 'bg-slate-400', text: 'text-slate-500 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-600/20' },
  no_show: { dot: 'bg-rose-500', bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-500/10' },
  completed: { dot: 'bg-green-500', bar: 'bg-green-500', text: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-500/10' },
  in_progress: { dot: 'bg-blue-500', bar: 'bg-blue-500', text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10' },
};
const DEFAULT_COLOR = STATUS_COLORS.cancelled;

/** Renders one status as a labelled progress bar. */
function StatusDistribution({ title, data, icon: Icon }) {
  const entries = Object.entries(data || {}).filter(([, n]) => n > 0);
  const total = entries.reduce((s, [, n]) => s + n, 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold text-slate-800 dark:text-white">{title}</h3>
        <span className="ml-auto text-xs tabular-nums text-slate-500 dark:text-slate-400">{total} total</span>
      </div>

      {entries.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">No records yet</p>
      ) : (
        <ul className="space-y-3">
          {entries.map(([status, count]) => {
            const c = STATUS_COLORS[status] || DEFAULT_COLOR;
            const pct = total ? Math.round((count / total) * 100) : 0;
            return (
              <li key={status}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                    <span className={`h-2 w-2 rounded-full ${c.dot}`} />
                    {titleCase(status)}
                  </span>
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">
                    {count} · {pct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                  <div className={`h-full rounded-full ${c.bar}`} style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** One KPI card. */
function StatCard({ label, value, sub, Icon, accent }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{value ?? '—'}</p>
          {sub ? <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p> : null}
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    vehicleApi
      .fetchDashboardStats()
      .then((res) => setStats(res.data.data))
      .catch(() => setStats({}));
  }, []);

  if (!stats) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const { counts = {}, revenue = 0, ordersByStatus = {}, bookingsByStatus = {}, recentOrders = [], recentBookings = [] } = stats;
  const users = counts.users || {};
  const vehicles = counts.vehicles || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Store overview · {formatDate(new Date().toISOString())}
          </p>
        </div>
        <Link
          to="/admin/vehicles"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Manage vehicles
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatCurrency(revenue)}
          sub="Paid & fulfilled orders"
          Icon={DollarSign}
          accent="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
        />
        <StatCard
          label="Orders"
          value={counts.orders}
          sub="All time"
          Icon={ShoppingCart}
          accent="bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
        />
        <StatCard
          label="Bookings"
          value={counts.bookings}
          sub="Garage appointments"
          Icon={CalendarCheck}
          accent="bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"
        />
        <StatCard
          label="Vehicles"
          value={vehicles.published}
          sub={`${vehicles.total} total`}
          Icon={Car}
          accent="bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
        />
      </div>

      {/* Secondary counts */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Customers" value={users.customers} Icon={Users} accent="bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400" />
        <StatCard label="Mechanics" value={users.mechanics} Icon={Wrench} accent="bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400" />
        <StatCard label="Service records" value={counts.serviceRecords} Icon={ClipboardList} accent="bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400" />
        <StatCard label="Admins" value={users.admins} Icon={ShieldCheck} accent="bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400" />
      </div>

      {/* Status distributions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <StatusDistribution title="Orders by status" data={ordersByStatus} icon={ShoppingCart} />
        <StatusDistribution title="Bookings by status" data={bookingsByStatus} icon={CalendarCheck} />
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-white">Recent orders</h3>
          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No orders yet</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700">
              {recentOrders.map((o) => {
                const c = STATUS_COLORS[o.status] || DEFAULT_COLOR;
                return (
                  <li key={o._id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-white">{o.user?.name || 'Customer'}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(o.createdAt)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-sm font-semibold tabular-nums text-slate-800 dark:text-white">{formatCurrency(o.totalAmount)}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${c.bg} ${c.text}`}>{titleCase(o.status)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-white">Recent bookings</h3>
          {recentBookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No bookings yet</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700">
              {recentBookings.map((b) => {
                const c = STATUS_COLORS[b.status] || DEFAULT_COLOR;
                return (
                  <li key={b._id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-white">{b.user?.name || 'Customer'}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {b.service?.name} · {formatDate(b.date)} {b.startTime}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${c.bg} ${c.text}`}>
                      {titleCase(b.status)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
