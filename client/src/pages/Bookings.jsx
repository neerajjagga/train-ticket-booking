import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, RefreshCw, Ticket, TrainFront, XCircle } from 'lucide-react';
import api, { getErrorMessage } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import {
  formatCurrency,
  formatDate,
  getRefundPreview,
  shortPnr
} from '../utils/format.js';

function Actions({ booking, onCancel }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link to={`/tickets/${booking.pnr}`} className="btn btn-secondary btn-sm">
        <Eye size={13} /> E-Ticket
      </Link>
      {booking.status === 'BOOKED' && (
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onCancel(booking)}
        >
          <XCircle size={13} /> Cancel
        </button>
      )}
    </div>
  );
}

export default function Bookings() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    else setRefreshing(true);
    setError('');

    try {
      const { data } = await api.get('/bookings/mine');
      setBookings(data.bookings);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load your bookings.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const preview = cancelTarget ? getRefundPreview(cancelTarget) : null;

  async function handleCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await api.post(`/bookings/${cancelTarget.pnr}/cancel`);
      toast.success(
        `Ticket cancelled. Refund of ${formatCurrency(data.refund)} has been initiated.`
      );
      setCancelTarget(null);
      await loadBookings(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not cancel this booking.'));
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="My bookings"
        subtitle="Every ticket you have booked, with e-tickets and cancellations."
        actions={
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadBookings(false)}
            disabled={refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      {error && (
        <ErrorAlert message={error} onRetry={() => loadBookings()} className="mb-4" />
      )}

      {loading ? (
        <div className="card flex items-center justify-center gap-3 p-10 text-sm text-slate-500">
          <span className="spinner h-5 w-5 text-brand-600" /> Loading your bookings…
        </div>
      ) : bookings.length === 0 && !error ? (
        <EmptyState
          icon={Ticket}
          title="No tickets yet"
          description="When you book a train, your e-ticket and refund controls will appear here."
          action={
            <Link to="/trains" className="btn btn-primary btn-sm">
              Book your first ticket
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {bookings.map((booking) => (
              <article key={booking.pnr} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <TrainFront size={17} />
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">{booking.trainName}</p>
                      <p className="text-xs text-slate-500">#{booking.trainNo}</p>
                    </div>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">PNR</dt>
                    <dd className="font-mono text-xs font-semibold text-slate-800">
                      {shortPnr(booking.pnr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Journey</dt>
                    <dd className="font-medium text-slate-800">
                      {formatDate(booking.journeyDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Route</dt>
                    <dd className="font-medium text-slate-800">
                      {booking.fromStation} → {booking.toStation}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Seats / Amount</dt>
                    <dd className="font-medium text-slate-800">
                      {booking.seats} · {formatCurrency(booking.amount)}
                    </dd>
                  </div>
                </dl>

                {booking.status === 'CANCELLED' && (
                  <p className="mt-2 text-xs font-medium text-rose-600">
                    Refund: {formatCurrency(booking.refund)}
                  </p>
                )}

                <div className="mt-3 border-t border-slate-100 pt-3">
                  <Actions booking={booking} onCancel={setCancelTarget} />
                </div>
              </article>
            ))}
          </div>

          <div className="card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="th">PNR</th>
                    <th className="th">Train</th>
                    <th className="th">Route</th>
                    <th className="th">Journey</th>
                    <th className="th">Seats</th>
                    <th className="th">Amount</th>
                    <th className="th">Status</th>
                    <th className="th">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((booking) => (
                    <tr key={booking.pnr} className="transition hover:bg-slate-50/70">
                      <td className="td font-mono text-xs font-semibold" title={booking.pnr}>
                        {shortPnr(booking.pnr)}
                      </td>
                      <td className="td">
                        <p className="font-semibold text-slate-900">{booking.trainName}</p>
                        <p className="text-xs text-slate-500">#{booking.trainNo}</p>
                      </td>
                      <td className="td whitespace-nowrap">
                        {booking.fromStation} → {booking.toStation}
                      </td>
                      <td className="td whitespace-nowrap">
                        {formatDate(booking.journeyDate)}
                      </td>
                      <td className="td">{booking.seats}</td>
                      <td className="td whitespace-nowrap">{formatCurrency(booking.amount)}</td>
                      <td className="td">
                        <StatusBadge status={booking.status} />
                        {booking.status === 'CANCELLED' && (
                          <p className="mt-1 text-xs font-medium text-rose-600">
                            Refund {formatCurrency(booking.refund)}
                          </p>
                        )}
                      </td>
                      <td className="td">
                        <Actions booking={booking} onCancel={setCancelTarget} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => {
          if (!cancelling) setCancelTarget(null);
        }}
        onConfirm={handleCancel}
        title={`Cancel ticket ${cancelTarget ? shortPnr(cancelTarget.pnr) : ''}?`}
        confirmLabel={
          preview?.allowed
            ? `Cancel & refund ${formatCurrency(preview.refund)}`
            : 'Cannot cancel'
        }
        confirmDisabled={!preview?.allowed}
        loading={cancelling}
      >
        {cancelTarget && preview && (
          <div className="space-y-3">
            <p className="text-slate-700">
              <strong>{cancelTarget.trainName}</strong> · {cancelTarget.fromStation} →{' '}
              {cancelTarget.toStation} · {formatDate(cancelTarget.journeyDate)} ·{' '}
              {cancelTarget.seats} seat{cancelTarget.seats === 1 ? '' : 's'} ·{' '}
              {formatCurrency(cancelTarget.amount)}
            </p>

            <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-inset ring-slate-200">
              <p className="font-semibold text-slate-800">Refund policy</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-slate-600">
                <li>100% refund when cancelling 3 or more days before the journey.</li>
                <li>50% refund when cancelling 1–2 days before the journey.</li>
                <li>No cancellation on or after the journey date.</li>
              </ul>
            </div>

            {preview.allowed ? (
              <p>
                This journey is <strong>{preview.days} day(s) away</strong>. You will
                receive a{' '}
                <strong>
                  {preview.days >= 3 ? '100%' : '50%'} refund of{' '}
                  {formatCurrency(preview.refund)}
                </strong>
                .
              </p>
            ) : (
              <p className="font-medium text-rose-700">
                This journey departs today or earlier, so it can no longer be cancelled.
              </p>
            )}

            <p className="text-xs text-slate-500">This action cannot be undone.</p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
