import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  Search,
  Ticket,
  TrainFront,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';
import BookingForm from '../components/BookingForm.jsx';
import PaymentModal from '../components/PaymentModal.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatCurrency, fullName, shortPnr } from '../utils/format.js';

function TrainCard({ train, onBook }) {
  const [open, setOpen] = useState(false);
  const soldOut = train.seatsAvailable <= 0;
  const seatsBadge = soldOut
    ? 'badge-danger'
    : train.seatsAvailable <= 10
      ? 'badge-warn'
      : 'badge-success';

  return (
    <article className="card p-5 transition hover:border-brand-200 hover:shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
            <TrainFront size={20} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">{train.name}</h2>
              <span className="badge badge-muted">#{train.trainNo}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
              <MapPin size={14} className="text-slate-400" />
              <span className="font-medium">{train.fromStation}</span>
              <ArrowRight size={13} className="text-slate-400" />
              <span className="font-medium">{train.toStation}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
          <p className="text-lg font-bold text-slate-900">
            {formatCurrency(train.fare)}
            <span className="ml-1 text-xs font-normal text-slate-500">/ seat</span>
          </p>
          <span className={`badge ${seatsBadge}`}>
            {soldOut ? 'Sold out' : `${train.seatsAvailable} seats left`}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">
          {open ? 'Choose a date and number of seats.' : 'Fare shown per passenger.'}
        </p>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setOpen((value) => !value)}
          disabled={soldOut}
        >
          {soldOut ? (
            'Sold out'
          ) : open ? (
            <>
              <X size={14} /> Close
            </>
          ) : (
            <>
              <Ticket size={14} /> Book
            </>
          )}
        </button>
      </div>

      {open && !soldOut && (
        <div className="mt-3">
          <BookingForm
            train={train}
            onBook={(details) => {
              setOpen(false);
              onBook(train, details);
            }}
          />
        </div>
      )}
    </article>
  );
}

export default function Trains() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [appliedQuery, setAppliedQuery] = useState(initialQuery);
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const loadTrains = useCallback(async (search) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/trains', {
        params: search ? { q: search } : {}
      });
      setTrains(data.trains);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load trains.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrains(appliedQuery);
  }, [appliedQuery, loadTrains]);

  function handleFilter(event) {
    event.preventDefault();
    setAppliedQuery(query.trim());
  }

  function clearFilter() {
    setQuery('');
    setAppliedQuery('');
  }

  function handleBook(train, details) {
    setPending({ train, ...details });
    setPaymentOpen(true);
  }

  async function handleConfirmPayment() {
    if (!pending) return;

    try {
      const { data } = await api.post('/bookings', {
        trainNo: pending.train.trainNo,
        journeyDate: pending.journeyDate,
        seats: pending.seats
      });

      setPaymentOpen(false);
      setPending(null);
      toast.success(`Payment successful. PNR ${shortPnr(data.booking.pnr)}.`);
      navigate(`/tickets/${data.booking.pnr}`);
    } catch (err) {
      // Seats may have changed since the list was loaded.
      loadTrains(appliedQuery);
      throw err;
    }
  }

  return (
    <div>
      <PageHeader
        title="Book a train"
        subtitle="Filter the network, pick a journey date, and reserve your seats."
      />

      <section className="card mb-5 p-4">
        <form onSubmit={handleFilter} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              className="input pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter by train number, name, or station…"
              aria-label="Filter trains"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary flex-1 sm:flex-none">
              Filter
            </button>
            {appliedQuery && (
              <button type="button" className="btn btn-secondary" onClick={clearFilter}>
                <X size={15} /> Clear
              </button>
            )}
          </div>
        </form>
      </section>

      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {loading
            ? 'Loading trains…'
            : appliedQuery
              ? `${trains.length} result${trains.length === 1 ? '' : 's'} for “${appliedQuery}”`
              : `${trains.length} train${trains.length === 1 ? '' : 's'} available`}
        </p>
      </div>

      {error && (
        <ErrorAlert
          message={error}
          onRetry={() => loadTrains(appliedQuery)}
          className="mb-4"
        />
      )}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((key) => (
            <div key={key} className="card animate-pulse p-5">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 rounded bg-slate-100" />
                  <div className="h-3 w-32 rounded bg-slate-100" />
                </div>
                <div className="h-8 w-20 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : trains.length === 0 && !error ? (
        <EmptyState
          icon={Search}
          title={appliedQuery ? 'No trains matched your filter' : 'No trains available'}
          description={
            appliedQuery
              ? 'Try a different train number, name, or station.'
              : 'An administrator has not added any trains yet.'
          }
          action={
            appliedQuery ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilter}>
                Clear filter
              </button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-3">
          {trains.map((train) => (
            <TrainCard key={train.trainNo} train={train} onBook={handleBook} />
          ))}
        </div>
      )}

      <PaymentModal
        open={paymentOpen}
        onClose={() => {
          setPaymentOpen(false);
          setPending(null);
        }}
        passengerName={fullName(user)}
        summary={
          pending
            ? {
                trainNo: pending.train.trainNo,
                trainName: pending.train.name,
                fromStation: pending.train.fromStation,
                toStation: pending.train.toStation,
                journeyDate: pending.journeyDate,
                seats: pending.seats,
                fare: pending.train.fare,
                amount: pending.amount
              }
            : null
        }
        onConfirm={handleConfirmPayment}
      />
    </div>
  );
}
