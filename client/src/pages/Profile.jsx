import { useEffect, useState } from 'react';
import { KeyRound, Mail, Save, ShieldCheck, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    address: user?.address || '',
    phone: user?.phone || ''
  });
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      address: user.address || '',
      phone: user.phone || ''
    });
  }, [user]);

  function updateForm(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  function updatePassword(field) {
    return (event) =>
      setPasswords((current) => ({ ...current, [field]: event.target.value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    setProfileError('');

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setProfileError('First and last name are required.');
      return;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      setProfileError('Phone number must be exactly 10 digits.');
      return;
    }
    if (form.address.trim().length < 5) {
      setProfileError('Address must be at least 5 characters.');
      return;
    }

    setSavingProfile(true);
    try {
      const { data } = await api.put('/profile', {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        address: form.address.trim(),
        phone: form.phone.trim()
      });
      setUser(data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      setProfileError(getErrorMessage(err, 'Could not update your profile.'));
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordError('');

    if (!passwords.oldPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (passwords.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.put('/profile/password', {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword
      });
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      setPasswordError(getErrorMessage(err, 'Could not change your password.'));
    } finally {
      setSavingPassword(false);
    }
  }

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Profile"
        subtitle="Keep your passenger details up to date and secure your account."
      />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
              <UserCircle size={20} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Passenger details</h2>
              <p className="text-sm text-slate-500">
                These appear on your e-tickets.
              </p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="profile-first">
                First name
              </label>
              <input
                id="profile-first"
                className="input"
                value={form.firstName}
                onChange={updateForm('firstName')}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="profile-last">
                Last name
              </label>
              <input
                id="profile-last"
                className="input"
                value={form.lastName}
                onChange={updateForm('lastName')}
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="profile-email">
                Email
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="profile-email"
                  className="input pl-9"
                  value={user.email}
                  disabled
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Email is your login identifier and cannot be changed.
              </p>
            </div>

            <div>
              <label className="label" htmlFor="profile-phone">
                Phone
              </label>
              <input
                id="profile-phone"
                className="input"
                value={form.phone}
                onChange={updateForm('phone')}
                inputMode="numeric"
                maxLength={10}
                required
              />
            </div>
            <div>
              <label className="label">Role</label>
              <div className="flex h-[42px] items-center gap-2 rounded-xl bg-slate-50 px-3.5 ring-1 ring-inset ring-slate-200">
                <ShieldCheck size={15} className="text-brand-600" />
                <span className="text-sm font-semibold text-slate-700">
                  {user.role === 'ADMIN' ? 'Administrator' : 'Customer'}
                </span>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="profile-address">
                Address
              </label>
              <textarea
                id="profile-address"
                className="input min-h-[88px] resize-y"
                value={form.address}
                onChange={updateForm('address')}
                required
              />
            </div>

            {profileError && (
              <p
                role="alert"
                className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 sm:col-span-2"
              >
                {profileError}
              </p>
            )}

            <div className="sm:col-span-2">
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? (
                  <>
                    <span className="spinner h-4 w-4" /> Saving…
                  </>
                ) : (
                  <>
                    <Save size={16} /> Save changes
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-100">
              <KeyRound size={20} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Change password</h2>
              <p className="text-sm text-slate-500">Use at least 6 characters.</p>
            </div>
          </div>

          <form onSubmit={changePassword} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="old-password">
                Current password
              </label>
              <input
                id="old-password"
                type="password"
                className="input"
                value={passwords.oldPassword}
                onChange={updatePassword('oldPassword')}
                autoComplete="current-password"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="new-password">
                New password
              </label>
              <input
                id="new-password"
                type="password"
                className="input"
                value={passwords.newPassword}
                onChange={updatePassword('newPassword')}
                autoComplete="new-password"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="confirm-new-password">
                Confirm new password
              </label>
              <input
                id="confirm-new-password"
                type="password"
                className="input"
                value={passwords.confirmPassword}
                onChange={updatePassword('confirmPassword')}
                autoComplete="new-password"
                required
              />
            </div>

            {passwordError && (
              <p
                role="alert"
                className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700"
              >
                {passwordError}
              </p>
            )}

            <button type="submit" className="btn btn-secondary w-full" disabled={savingPassword}>
              {savingPassword ? (
                <>
                  <span className="spinner h-4 w-4" /> Updating…
                </>
              ) : (
                <>
                  <KeyRound size={16} /> Update password
                </>
              )}
            </button>
          </form>

          <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-500 ring-1 ring-inset ring-slate-200">
            Sessions stay signed in after a password change. Log out and back in on
            shared devices.
          </p>
        </section>
      </div>
    </div>
  );
}
