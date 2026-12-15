import { CalendarClock, User } from 'lucide-react';
import DashboardLayout from './DashboardLayout.jsx';

const NAV = [
  { to: '/mechanic', label: 'Schedule', end: true, Icon: CalendarClock },
  { to: '/account/profile', label: 'Profile', Icon: User },
];

export default function MechanicLayout() {
  return <DashboardLayout brand="Workshop" nav={NAV} />;
}
