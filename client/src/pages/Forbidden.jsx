import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Forbidden() {
  const { user } = useAuth();
  const home = user?.role === 'ADMIN' ? '/admin' : '/home';

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="card w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-100">
          <ShieldAlert size={26} />
        </span>
        <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-slate-400">
          403
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Access denied</h1>
        <p className="mt-2 text-sm text-slate-500">
          Your role does not have permission to open this area. Use the links below to
          get back to your workspace.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link to={user ? home : '/login'} className="btn btn-primary">
            {user ? 'Go to my dashboard' : 'Go to login'}
          </Link>
          {user && (
            <Link to={user.role === 'ADMIN' ? '/admin' : '/home'} className="btn btn-secondary">
              Home
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
