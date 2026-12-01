import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  TrainFront,
  Wallet
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../api/client.js';
import { cn } from '../utils/format.js';

const DEMO_ADMIN = { email: 'admin@railway.com', password: 'admin123' };

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('USER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function selectMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  function fillDemo() {
    setEmail(DEMO_ADMIN.email);
    setPassword(DEMO_ADMIN.password);
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.firstName}!`);
      const from = location.state?.from?.pathname;
      const fallback = user.role === 'ADMIN' ? '/admin' : '/home';
      navigate(from && from !== '/login' ? from : fallback, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to log in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-brand-950 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 backdrop-blur">
            <TrainFront size={22} />
          </span>
          <div>
            <p className="text-lg font-bold tracking-tight text-white">RailGo</p>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-brand-200">
              Ticket Reservation
            </p>
          </div>
        </div>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-100 ring-1 ring-white/15">
            <ShieldCheck size={14} /> Role-based railway portal
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-white">
            Your journey starts here.
          </h1>
          <p className="mt-4 text-base leading-7 text-brand-100/80">
            Book a seat in seconds, carry a digital ticket, and cancel with a refund
            policy you can actually understand.
          </p>

          <ul className="mt-8 space-y-4">
            {[
              {
                icon: CalendarCheck,
                title: 'Live seat availability',
                text: 'Atomic seat reservations — no overselling, ever.'
              },
              {
                icon: Wallet,
                title: 'Transparent refunds',
                text: '100% back when you cancel 3+ days before departure, 50% otherwise.'
              },
              {
                icon: Lock,
                title: 'Secure sessions',
                text: 'Hashed passwords and httpOnly cookie sessions.'
              }
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-100 ring-1 ring-white/10">
                  <Icon size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="text-sm text-brand-100/70">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-brand-200/60">
          Train ticket reservation demo · MERN stack
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow">
              <TrainFront size={20} />
            </span>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">RailGo</p>
              <p className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
                Ticket Reservation
              </p>
            </div>
          </div>

          <div className="card p-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">
              Log in to book tickets or manage the railway network.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => selectMode('USER')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition',
                  mode === 'USER'
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                )}
              >
                <TrainFront size={15} /> Customer
              </button>
              <button
                type="button"
                onClick={() => selectMode('ADMIN')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition',
                  mode === 'ADMIN'
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                )}
              >
                <ShieldCheck size={15} /> Admin
              </button>
            </div>

            {mode === 'ADMIN' ? (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm">
                <p className="font-semibold text-amber-900">Seeded administrator</p>
                <p className="mt-1 font-mono text-xs text-amber-800">
                  {DEMO_ADMIN.email} / {DEMO_ADMIN.password}
                </p>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-900 underline decoration-amber-400 underline-offset-2 hover:text-amber-950"
                >
                  Fill demo credentials <ArrowRight size={12} />
                </button>
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-3 text-sm text-slate-500 ring-1 ring-inset ring-slate-200">
                New customer?{' '}
                <Link to="/register" className="font-semibold text-brand-700 hover:underline">
                  Create an account
                </Link>{' '}
                to start booking.
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              <div>
                <label className="label" htmlFor="login-email">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    className="input pl-9"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="login-password">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="input px-9"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700"
                >
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner h-4 w-4" /> Signing in…
                  </>
                ) : (
                  <>
                    Sign in <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-500">
              {mode === 'ADMIN' ? (
                <>
                  Looking for a customer login?{' '}
                  <button
                    type="button"
                    onClick={() => selectMode('USER')}
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    Switch to customer
                  </button>
                </>
              ) : (
                <>
                  Already registered?{' '}
                  <Link to="/register" className="font-semibold text-brand-700 hover:underline">
                    Create another account
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
