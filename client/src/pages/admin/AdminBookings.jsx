import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Ticket, Users } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client.js';
import PageHeader from '../../components/PageHeader.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { formatCurrency, formatDate, formatDateTime, shortPnr } from '../../utils/format.js';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadBookings = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    else setRefreshing(true);
    setError('');

    try {
      const { data } = await api.get('/admin/bookings');
      setBookings(data.bookings);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load bookings.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const activeCount = bookings.filter((booking) => booking.status === 'BOOKED').length;

  return (
    <div>
      <PageHeader
        title="All bookings"
        subtitle="Every ticket across the network, with customer contact and refunds."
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

      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Ticket size={15} /> {bookings.length} booking{bookings.length === 1 ? '' : 's'}
        </span>
        <span className="text-slate-300">|</span>
        <span className="inline-flex items-center gap-1.5">
          <Users size={15} /> {activeCount} active
        </span>
      </div>

      {error && (
        <ErrorAlert message={error} onRetry={() => loadBookings()} className="mb-4" />
      )}

      {loading ? (
        <div className="card flex items-center justify-center gap-3 p-10 text-sm text-slate-500">
          <span className="spinner h-5 w-5 text-brand-600" /> Loading bookings…
        </div>
      ) : bookings.length === 0 && !error ? (
        <EmptyState
          icon={Ticket}
          title="No bookings yet"
          description="Customer bookings will appear here as soon as they are made."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">PNR</th>
                  <th className="th">Customer</th>
                  <th className="th">Train</th>
                  <th className="th">Route</th>
                  <th className="th">Journey</th>
                  <th className="th">Seats</th>
                  <th className="th">Amount</th>
                  <th className="th">Status</th>
                  <th className="th">Refund</th>
                  <th className="th">Booked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((booking) => (
                  <tr key={booking.pnr} className="hover:bg-slate-50/70">
                    <td className="td font-mono text-xs font-semibold" title={booking.pnr}>
                      {shortPnr(booking.pnr)}
                    </td>
                    <td className="td">
                      <p className="font-medium text-slate-900">
                        {booking.user?.email || 'Deleted user'}
                      </p>
                      {booking.user && (
                        <p className="text-xs text-slate-500">
                          {[booking.user.firstName, booking.user.lastName]
                            .filter(Boolean)
                            .join(' ')}
                        </p>
                      )}
                    </td>
                    <td className="td">
                      <p className="font-medium text-slate-900">{booking.trainName}</p>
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
                    </td>
                    <td className="td whitespace-nowrap">
                      {booking.status === 'CANCELLED' ? (
                        <span className="font-semibold text-rose-600">
                          {formatCurrency(booking.refund)}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="td whitespace-nowrap text-xs text-slate-500">
                      {formatDateTime(booking.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
