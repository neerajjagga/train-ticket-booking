import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  Printer,
  Ticket,
  TrainFront,
  User,
  Wallet
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  fullName
} from '../utils/format.js';

export default function ETicket() {
  const { pnr } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get(`/bookings/${pnr}`)
      .then(({ data }) => {
        if (active) setBooking(data.booking);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load this ticket.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pnr]);

  if (loading) {
    return (
      <div className="card flex items-center justify-center gap-3 p-12 text-sm text-slate-500">
        <span className="spinner h-5 w-5 text-brand-600" /> Loading e-ticket…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-print">
        <PageHeader
          title="E-Ticket"
          subtitle="Your digital ticket — print it or keep it on your phone."
          actions={
            <>
              <Link to="/bookings" className="btn btn-secondary">
                <ArrowLeft size={15} /> Back
              </Link>
              {booking && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => window.print()}
                >
                  <Printer size={15} /> Print
                </button>
              )}
            </>
          }
        />
      </div>

      {error && (
        <ErrorAlert message={error} className="mb-4" />
      )}

      {booking && (
        <article className="print-area card overflow-hidden">
          <header className="relative flex flex-col gap-4 bg-gradient-to-r from-brand-950 via-brand-900 to-brand-700 px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                <TrainFront size={21} />
              </span>
              <div>
                <p className="text-lg font-bold tracking-tight">RailGo</p>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-brand-200">
                  Electronic ticket
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-[11px] font-medium uppercase tracking-widest text-brand-200">
                PNR
              </p>
              <p className="break-all font-mono text-sm font-semibold tracking-wide">
                {booking.pnr}
              </p>
            </div>
          </header>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-6 py-3">
            <StatusBadge status={booking.status} />
            <p className="text-xs text-slate-500">
              Booked on {formatDateTime(booking.createdAt)}
            </p>
          </div>

          <div className="grid gap-6 px-6 py-6 sm:grid-cols-[1.5fr_1fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">{booking.trainName}</h1>
                <span className="badge badge-muted">#{booking.trainNo}</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-lg font-semibold text-slate-800">
                <MapPin size={18} className="text-brand-600" />
                {booking.fromStation}
                <ArrowRight size={17} className="text-slate-400" />
                {booking.toStation}
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                <div>
                  <dt className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                    <CalendarDays size={12} /> Journey date
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-800">
                    {formatDate(booking.journeyDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Seats
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-800">
                    {booking.seats}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                    <Ticket size={12} /> Amount
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-800">
                    {formatCurrency(booking.amount)}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                    <Wallet size={12} /> Refund
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-800">
                    {booking.status === 'CANCELLED'
                      ? formatCurrency(booking.refund)
                      : '—'}
                  </dd>
                </div>
              </dl>

              {booking.status === 'CANCELLED' && (
                <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                  <p className="text-sm font-semibold text-rose-800">
                    This ticket has been cancelled
                  </p>
                  <p className="mt-1 text-xs text-rose-700">
                    Refund issued: {formatCurrency(booking.refund)}
                    {booking.cancelledAt
                      ? ` on ${formatDateTime(booking.cancelledAt)}`
                      : ''}
                    .
                  </p>
                </div>
              )}
            </div>

            <aside className="rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <User size={13} /> Passenger
              </p>
              <p className="mt-2 font-semibold text-slate-900">{fullName(booking.user)}</p>

              <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                {booking.user?.email && (
                  <p className="flex items-center gap-1.5 break-all">
                    <Mail size={13} className="shrink-0 text-slate-400" />
                    {booking.user.email}
                  </p>
                )}
                {booking.user?.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone size={13} className="shrink-0 text-slate-400" />
                    {booking.user.phone}
                  </p>
                )}
              </div>

              <div className="mt-4 border-t border-slate-200 pt-3">
                <p className="text-xs text-slate-500">Journey status</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">
                  {booking.status === 'BOOKED' ? 'Confirmed' : 'Cancelled'}
                </p>
              </div>
            </aside>
          </div>

          <footer className="flex flex-col gap-3 border-t border-dashed border-slate-300 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-44"
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #0f172a 0 2px, transparent 2px 4px, #0f172a 4px 5px, transparent 5px 9px)'
                }}
              />
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                {booking.pnr}
              </span>
            </div>
            <p className="max-w-xs text-xs leading-5 text-slate-500">
              Carry a valid photo ID while travelling. Refunds follow the RailGo
              cancellation policy.
            </p>
          </footer>
        </article>
      )}
    </div>
  );
}
