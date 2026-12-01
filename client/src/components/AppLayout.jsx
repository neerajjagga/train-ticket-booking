import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Ticket,
  TrainFront,
  User,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { cn, fullName, initials } from '../utils/format.js';

const USER_NAV = [
  { to: '/home', label: 'Home', icon: LayoutDashboard },
  { to: '/trains', label: 'Book Tickets', icon: TrainFront },
  { to: '/search', label: 'Fare Enquiry', icon: Search },
  { to: '/availability', label: 'Seat Availability', icon: CalendarDays },
  { to: '/bookings', label: 'My Bookings', icon: Ticket },
  { to: '/profile', label: 'Profile', icon: User }
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/trains', label: 'Manage Trains', icon: TrainFront },
  { to: '/admin/bookings', label: 'All Bookings', icon: Users },
  { to: '/admin/profile', label: 'Profile', icon: User }
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-md shadow-brand-900/20">
        <TrainFront size={21} />
      </span>
      <div>
        <p className="text-base font-bold tracking-tight text-slate-900">RailGo</p>
        <p className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
          Ticket Reservation
        </p>
      </div>
    </div>
  );
}

function SidebarNav({ items, onNavigate }) {
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
        Menu
      </p>
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/20'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            )
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  if (!user) return null;

  const items = user.role === 'ADMIN' ? ADMIN_NAV : USER_NAV;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      toast.info('You have been logged out.');
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  function UserPanel() {
    return (
      <div className="border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
            {initials(user)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">{fullName(user)}</p>
            <p className="truncate text-xs text-slate-500">
              {user.role === 'ADMIN' ? 'Administrator' : 'Customer'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-rose-600"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="px-6 py-5">
          <Brand />
        </div>
        <SidebarNav items={items} />
        <UserPanel />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between px-5 py-5">
              <Brand />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <SidebarNav items={items} onNavigate={() => setDrawerOpen(false)} />
            <UserPanel />
          </div>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="lg:hidden">
            <Brand />
          </div>

          <div className="ml-auto flex items-center gap-3">
            <span
              className={cn(
                'badge hidden sm:inline-flex',
                user.role === 'ADMIN' ? 'badge-warn' : 'badge-muted'
              )}
            >
              {user.role === 'ADMIN' ? 'Administrator' : 'Customer'}
            </span>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">{fullName(user)}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
              {initials(user)}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
