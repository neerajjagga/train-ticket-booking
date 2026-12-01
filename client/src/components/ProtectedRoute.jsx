import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { FullPageLoader } from './Spinner.jsx';

export function RoleGuard({ allow, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageLoader label="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (allow && user.role !== allow) return <Navigate to="/unauthorized" replace />;

  return children ?? <Outlet />;
}

export function PublicOnly({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <FullPageLoader label="Checking your session…" />;
  if (user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/home'} replace />;
  }

  return children;
}
