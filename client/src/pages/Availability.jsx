import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin, Search, TrainFront } from 'lucide-react';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatCurrency } from '../utils/format.js';

const SAMPLE_TRAINS = [10101, 10102, 10103, 10104];

export default function Availability() {
  const [searchParams] = useSearchParams();
  const [trainNo, setTrainNo] = useState(searchParams.get('trainNo') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lookedUp, setLookedUp] = useState('');

  async function lookup(number) {
    const value = String(number).trim();
    if (!value) {
      setError('Enter a train number to check availability.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    setLookedUp(value);

    try {
      const { data } = await api.get(`/trains/${encodeURIComponent(value)}/availability`);
      setResult(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not fetch seat availability.'));
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    lookup(trainNo);
  }

  return (
    <div>
      <PageHeader
        title="Seat availability"
        subtitle="Check live seats and fare for any train by its number."
      />

      <section className="card p-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <TrainFront
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              className="input pl-9"
              value={trainNo}
              onChange={(event) => setTrainNo(event.target.value)}
              placeholder="Train number, e.g. 10103"
              inputMode="numeric"
              aria-label="Train number"
            />
          </div>
          <button type="submit" className="btn btn-primary sm:w-auto" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner h-4 w-4" /> Checking…
              </>
            ) : (
              <>
                <Search size={16} /> Check seats
              </>
            )}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Try:</span>
          {SAMPLE_TRAINS.map((number) => (
            <button
              key={number}
              type="button"
              onClick={() => {
                setTrainNo(String(number));
                lookup(number);
              }}
              className="rounded-full bg-slate-100 px-2.5 py-1 font-mono font-semibold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {number}
            </button>
          ))}
        </div>
      </section>

      {error && <ErrorAlert message={error} className="mt-4" />}

      <div className="mt-5">
        {loading ? (
          <div className="card flex items-center justify-center gap-3 p-10 text-sm text-slate-500">
            <span className="spinner h-5 w-5 text-brand-600" /> Checking live availability…
          </div>
        ) : result ? (
          <div className="card overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <TrainFront size={21} />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-slate-900">{result.name}</h2>
                    <span className="badge badge-muted">#{result.trainNo}</span>
                  </div>
                  <p className="text-sm text-slate-500">
                    {result.fromStation} → {result.toStation}
                  </p>
                </div>
              </div>
              <span
                className={`badge ${
                  result.seatsAvailable <= 0
                    ? 'badge-danger'
                    : result.seatsAvailable <= 10
                      ? 'badge-warn'
                      : 'badge-success'
                }`}
              >
                {result.seatsAvailable <= 0
                  ? 'Sold out'
                  : `${result.seatsAvailable} seats available`}
              </span>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Route
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                  <MapPin size={14} className="text-brand-600" />
                  {result.fromStation}
                  <ArrowRight size={13} className="text-slate-400" />
                  {result.toStation}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Fare per seat
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formatCurrency(result.fare)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Seats left
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {result.seatsAvailable}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <CalendarDays size={13} />
                Seat counts are live. Availability is per train, not per date.
              </p>
              <Link
                to={`/trains?q=${result.trainNo}`}
                className={`btn btn-primary btn-sm ${
                  result.seatsAvailable <= 0 ? 'pointer-events-none opacity-50' : ''
                }`}
              >
                Book this train <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        ) : lookedUp && !error ? (
          <EmptyState
            title={`Train ${lookedUp} not found`}
            description="Check the train number and try again."
          />
        ) : !error ? (
          <EmptyState
            icon={CalendarDays}
            title="Check a train's seats"
            description="Enter a train number above, or pick one of the sample trains to see live availability."
          />
        ) : null}
      </div>
    </div>
  );
}
