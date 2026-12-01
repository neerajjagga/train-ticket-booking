import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Search,
  Ticket,
  TrainFront,
  Wallet
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/client.js';
import { formatCurrency, formatDate, shortPnr } from '../utils/format.js';

const QUICK_ACTIONS = [
  {
    to: '/trains',
    icon: TrainFront,
    title: 'Book a ticket',
    text: 'Browse trains and reserve seats with a mock payment.',
    accent: 'bg-brand-50 text-brand-700 ring-brand-100'
  },
  {
    to: '/search',
    icon: Search,
    title: 'Fare enquiry',
    text: 'Find trains between two stations and compare fares.',
    accent: 'bg-sky-50 text-sky-700 ring-sky-100'
  },
  {
    to: '/availability',
    icon: CalendarDays,
    title: 'Seat availability',
    text: 'Check live seats for any train number.',
    accent: 'bg-emerald-50 text-emerald-700 ring-emerald-100'
  },
  {
    to: '/bookings',
    icon: Ticket,
    title: 'My bookings',
    text: 'View e-tickets, cancel trips and track refunds.',
    accent: 'bg-amber-50 text-amber-700 ring-amber-100'
  }
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    api
      .get('/bookings/mine')
      .then(({ data }) => {
        if (active) setBookings(data.bookings);
      })
      .catch(() => {
        if (active) setBookings([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const { upcoming, stats } = useMemo(() => {
    const now = new Date();
    const startOfToday = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

    const booked = bookings.filter((booking) => booking.status === 'BOOKED');
    const sortedUpcoming = booked
      .filter((booking) => new Date(booking.journeyDate).getTime() >= startOfToday)
      .sort((a, b) => new Date(a.journeyDate) - new Date(b.journeyDate));

    return {
      upcoming: sortedUpcoming[0] ?? null,
      stats: {
        total: bookings.length,
        active: booked.length,
        spend: booked.reduce((sum, booking) => sum + Number(booking.amount || 0), 0)
      }
    };
  }, [bookings]);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-brand-200">{greeting()},</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              {user.firstName} {user.lastName}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-brand-100/80 sm:text-base">
              Where are you headed next? Seat availability updates live, refunds are
              transparent, and your e-ticket is always in your pocket.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/trains" className="btn bg-white text-brand-900 hover:bg-brand-50">
                Book a train <ArrowRight size={16} />
              </Link>
              <Link
                to="/bookings"
                className="btn bg-white/10 text-white ring-1 ring-inset ring-white/25 hover:bg-white/15"
              >
                My bookings
              </Link>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 lg:w-80">
            {[
              { label: 'Bookings', value: stats.total },
              { label: 'Active', value: stats.active },
              { label: 'Spent', value: formatCurrency(stats.spend) }
            ].map(({ label, value }) => (
              <div
                key={label}
                className="rounded-xl bg-white/10 px-3 py-3 ring-1 ring-inset ring-white/15 backdrop-blur"
              >
                <dt className="text-[11px] font-medium uppercase tracking-wide text-brand-200">
                  {label}
                </dt>
                <dd className="mt-1 truncate text-sm font-bold text-white sm:text-base">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_ACTIONS.map(({ to, icon: Icon, title, text, accent }) => (
          <Link
            key={to}
            to={to}
            className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className={`inline-flex rounded-xl p-2.5 ring-1 ${accent}`}>
              <Icon size={20} />
            </span>
            <h2 className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              {title}
              <ArrowRight
                size={14}
                className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600"
              />
            </h2>
            <p className="mt-1 text-sm leading-5 text-slate-500">{text}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Your next journey</h2>
              <p className="text-sm text-slate-500">The soonest upcoming booked trip.</p>
            </div>
            <Link
              to="/bookings"
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="mt-4">
            {loading ? (
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                <span className="spinner h-4 w-4 text-brand-600" /> Loading your trips…
              </div>
            ) : upcoming ? (
              <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{upcoming.trainName}</p>
                    <p className="text-xs text-slate-500">Train #{upcoming.trainNo}</p>
                  </div>
                  <span className="badge badge-success">Booked</span>
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-800">
                  <MapPin size={15} className="text-brand-600" />
                  {upcoming.fromStation}
                  <ArrowRight size={14} className="text-slate-400" />
                  {upcoming.toStation}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-slate-500">Date</dt>
                    <dd className="font-semibold text-slate-800">
                      {formatDate(upcoming.journeyDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Seats</dt>
                    <dd className="font-semibold text-slate-800">{upcoming.seats}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Amount</dt>
                    <dd className="font-semibold text-slate-800">
                      {formatCurrency(upcoming.amount)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">PNR</dt>
                    <dd className="font-mono text-xs font-semibold text-slate-800">
                      {shortPnr(upcoming.pnr)}
                    </dd>
                  </div>
                </dl>

                <Link
                  to={`/tickets/${upcoming.pnr}`}
                  className="btn btn-primary btn-sm mt-4"
                >
                  View e-ticket <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-slate-300 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="rounded-xl bg-slate-100 p-2.5 text-slate-400">
                    <Ticket size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">No upcoming trip yet</p>
                    <p className="text-sm text-slate-500">
                      Search for a train and your next ticket will appear here.
                    </p>
                  </div>
                </div>
                <Link to="/trains" className="btn btn-secondary btn-sm">
                  Find trains
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">Refund policy</h2>
          <p className="text-sm text-slate-500">Know exactly what comes back if plans change.</p>

          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-3 rounded-xl bg-emerald-50 p-3.5 ring-1 ring-inset ring-emerald-100">
              <Wallet size={17} className="mt-0.5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold text-emerald-900">100% refund</p>
                <p className="text-emerald-700">Cancel 3 or more days before the journey.</p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-xl bg-amber-50 p-3.5 ring-1 ring-inset ring-amber-100">
              <Wallet size={17} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold text-amber-900">50% refund</p>
                <p className="text-amber-700">Cancel 1–2 days before the journey.</p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 ring-1 ring-inset ring-slate-200">
              <CalendarDays size={17} className="mt-0.5 shrink-0 text-slate-500" />
              <div>
                <p className="font-semibold text-slate-800">No cancellation</p>
                <p className="text-slate-500">On or after the journey date.</p>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
