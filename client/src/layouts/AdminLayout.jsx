import {
  CalendarCheck,
  Car,
  ClipboardList,
  LayoutDashboard,
  ShoppingCart,
  Tags,
  Users,
  Wrench,
} from 'lucide-react';
import DashboardLayout from './DashboardLayout.jsx';

const NAV = [
  { to: '/admin', label: 'Dashboard', end: true, Icon: LayoutDashboard },
  { to: '/admin/vehicles', label: 'Vehicles', Icon: Car },
  { to: '/admin/catalog', label: 'Catalog', Icon: Tags },
  { to: '/admin/services', label: 'Services', Icon: Wrench },
  { to: '/admin/bookings', label: 'Bookings', Icon: CalendarCheck },
  { to: '/admin/records', label: 'Service records', Icon: ClipboardList },
  { to: '/admin/orders', label: 'Orders', Icon: ShoppingCart },
  { to: '/admin/users', label: 'Users', Icon: Users },
];

export default function AdminLayout() {
  return <DashboardLayout brand="Admin" nav={NAV} />;
}
