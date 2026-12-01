import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, TrainFront } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../api/client.js';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  confirmPassword: ''
};

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Enter your first and last name.');
      return;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      setError('Phone number must be exactly 10 digits.');
      return;
    }
    if (form.address.trim().length < 5) {
      setError('Address must be at least 5 characters.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        password: form.password
      });
      toast.success(`Account created. Welcome aboard, ${user.firstName}!`);
      navigate('/home', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create your account.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10 sm:px-8">
      <div className="mx-auto w-full max-w-2xl">
        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-700"
        >
          <ArrowLeft size={16} /> Back to login
        </Link>

        <div className="card overflow-hidden">
          <div className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-brand-950 to-brand-800 px-6 py-5 text-white sm:px-8">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
              <TrainFront size={20} />
            </span>
            <div>
              <p className="text-lg font-bold tracking-tight">Create your RailGo account</p>
              <p className="text-sm text-brand-100/80">
                Customer accounts can book tickets and manage refunds.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8" noValidate>
            <div>
              <label className="label" htmlFor="reg-first">
                First name
              </label>
              <input
                id="reg-first"
                className="input"
                value={form.firstName}
                onChange={update('firstName')}
                autoComplete="given-name"
                placeholder="Aarav"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="reg-last">
                Last name
              </label>
              <input
                id="reg-last"
                className="input"
                value={form.lastName}
                onChange={update('lastName')}
                autoComplete="family-name"
                placeholder="Sharma"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="reg-email">
                Email address
              </label>
              <input
                id="reg-email"
                type="email"
                className="input"
                value={form.email}
                onChange={update('email')}
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="reg-phone">
                Phone number
              </label>
              <input
                id="reg-phone"
                className="input"
                value={form.phone}
                onChange={update('phone')}
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder="10-digit mobile number"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="reg-address">
                Address
              </label>
              <textarea
                id="reg-address"
                className="input min-h-[88px] resize-y"
                value={form.address}
                onChange={update('address')}
                autoComplete="street-address"
                placeholder="House number, street, city, state"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="reg-password">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                className="input"
                value={form.password}
                onChange={update('password')}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="reg-confirm">
                Confirm password
              </label>
              <input
                id="reg-confirm"
                type="password"
                className="input"
                value={form.confirmPassword}
                onChange={update('confirmPassword')}
                autoComplete="new-password"
                placeholder="Repeat your password"
                required
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 sm:col-span-2"
              >
                {error}
              </div>
            )}

            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                By registering you agree to the demo refund policy shown at cancellation.
              </p>
              <button type="submit" className="btn btn-primary sm:w-auto" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner h-4 w-4" /> Creating account…
                  </>
                ) : (
                  <>
                    Create account <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>

            <p className="text-sm text-slate-500 sm:col-span-2">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-700 hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
