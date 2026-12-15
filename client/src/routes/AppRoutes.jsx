import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import MainLayout from '../layouts/MainLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import MechanicLayout from '../layouts/MechanicLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import AdminRoute from './AdminRoute.jsx';
import MechanicRoute from './MechanicRoute.jsx';
import Spinner from '../components/common/Spinner.jsx';

const Home = lazy(() => import('../pages/public/Home.jsx'));
const Login = lazy(() => import('../pages/public/Login.jsx'));
const Register = lazy(() => import('../pages/public/Register.jsx'));
const About = lazy(() => import('../pages/public/About.jsx'));
const Contact = lazy(() => import('../pages/public/Contact.jsx'));

const VehicleList = lazy(() => import('../pages/shop/VehicleList.jsx'));
const VehicleDetail = lazy(() => import('../pages/shop/VehicleDetail.jsx'));
const Cart = lazy(() => import('../pages/shop/Cart.jsx'));
const Checkout = lazy(() => import('../pages/shop/Checkout.jsx'));
const OrderSuccess = lazy(() => import('../pages/shop/OrderSuccess.jsx'));

const Services = lazy(() => import('../pages/garage/Services.jsx'));
const ServiceDetail = lazy(() => import('../pages/garage/ServiceDetail.jsx'));
const BookAppointment = lazy(() => import('../pages/garage/BookAppointment.jsx'));
const MyBookings = lazy(() => import('../pages/garage/MyBookings.jsx'));

const Profile = lazy(() => import('../pages/account/Profile.jsx'));
const MyOrders = lazy(() => import('../pages/account/MyOrders.jsx'));
const ServiceHistory = lazy(() => import('../pages/account/ServiceHistory.jsx'));

const Dashboard = lazy(() => import('../pages/admin/Dashboard.jsx'));
const ManageVehicles = lazy(() => import('../pages/admin/ManageVehicles.jsx'));
const ManageBookings = lazy(() => import('../pages/admin/ManageBookings.jsx'));
const ManageUsers = lazy(() => import('../pages/admin/ManageUsers.jsx'));
const Orders = lazy(() => import('../pages/admin/Orders.jsx'));
const ManageServices = lazy(() => import('../pages/admin/ManageServices.jsx'));
const Catalog = lazy(() => import('../pages/admin/Catalog.jsx'));
const ServiceRecords = lazy(() => import('../pages/admin/ServiceRecords.jsx'));

const MechanicSchedule = lazy(() => import('../pages/mechanic/Schedule.jsx'));

function Fallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/vehicles" element={<VehicleList />} />
          <Route path="/vehicles/:id" element={<VehicleDetail />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetail />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success" element={<OrderSuccess />} />
            <Route path="/book" element={<BookAppointment />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/account/profile" element={<Profile />} />
            <Route path="/account/orders" element={<MyOrders />} />
            <Route path="/account/service-history" element={<ServiceHistory />} />
          </Route>
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="vehicles" element={<ManageVehicles />} />
            <Route path="catalog" element={<Catalog />} />
            <Route path="services" element={<ManageServices />} />
            <Route path="bookings" element={<ManageBookings />} />
            <Route path="records" element={<ServiceRecords />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="orders" element={<Orders />} />
          </Route>
        </Route>

        <Route element={<MechanicRoute />}>
          <Route path="/mechanic" element={<MechanicLayout />}>
            <Route index element={<MechanicSchedule />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
