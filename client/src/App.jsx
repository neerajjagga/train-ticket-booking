import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { FullPageLoader } from './components/Spinner.jsx';
import { PublicOnly, RoleGuard } from './components/ProtectedRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Home from './pages/Home.jsx';
import Trains from './pages/Trains.jsx';
import SearchFare from './pages/SearchFare.jsx';
import Availability from './pages/Availability.jsx';
import Bookings from './pages/Bookings.jsx';
import ETicket from './pages/ETicket.jsx';
import Profile from './pages/Profile.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminTrains from './pages/admin/AdminTrains.jsx';
import AdminBookings from './pages/admin/AdminBookings.jsx';
import Forbidden from './pages/Forbidden.jsx';
import NotFound from './pages/NotFound.jsx';

function RootRedirect() {
  const { user, loading } = useAuth();

  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;

  return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/home'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      <Route
        path="/login"
        element={
          <PublicOnly>
            <Login />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <Register />
          </PublicOnly>
        }
      />

      <Route
        element={
          <RoleGuard allow="USER">
            <AppLayout />
          </RoleGuard>
        }
      >
        <Route path="/home" element={<Home />} />
        <Route path="/trains" element={<Trains />} />
        <Route path="/search" element={<SearchFare />} />
        <Route path="/availability" element={<Availability />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/tickets/:pnr" element={<ETicket />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route
        element={
          <RoleGuard allow="ADMIN">
            <AppLayout />
          </RoleGuard>
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/trains" element={<AdminTrains />} />
        <Route path="/admin/bookings" element={<AdminBookings />} />
        <Route path="/admin/profile" element={<Profile />} />
      </Route>

      <Route path="/unauthorized" element={<Forbidden />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
