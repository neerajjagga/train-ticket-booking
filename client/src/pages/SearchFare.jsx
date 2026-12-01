import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  MapPin,
  Search,
  TrainFront
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatCurrency } from '../utils/format.js';

export default function SearchFare() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [results, setResults] = useState(null);
  const [searchedFor, setSearchedFor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function runSearch(fromStation, toStation) {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/trains/search', {
        params: { from: fromStation, to: toStation }
      });
      setResults(data.trains);
      setSearchedFor({ from: data.from, to: data.to });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not fetch fares.'));
      setResults(null);
      setSearchedFor(null);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const fromStation = from.trim();
    const toStation = to.trim();

    if (!fromStation || !toStation) {
      setError('Enter both the origin and destination stations.');
      return;
    }

    runSearch(fromStation, toStation);
  }

  function swapStations() {
    setFrom(to);
    setTo(from);
  }

  return (
    <div>
      <PageHeader
        title="Fare enquiry"
        subtitle="Find trains between two stations and compare fares."
      />

      <section className="card p-5">
        <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-[1fr_auto_1fr_auto] md:items-end">
          <div>
            <label className="label" htmlFor="fare-from">
              From
            </label>
            <div className="relative">
              <MapPin
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="fare-from"
                className="input pl-9"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                placeholder="e.g. Gaya"
                autoComplete="off"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={swapStations}
            className="btn btn-secondary h-[42px] w-[42px] self-end p-0 md:mb-0"
            title="Swap stations"
            aria-label="Swap stations"
          >
            <ArrowLeftRight size={16} />
          </button>

          <div>
            <label className="label" htmlFor="fare-to">
              To
            </label>
            <div className="relative">
              <MapPin
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="fare-to"
                className="input pl-9"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                placeholder="e.g. Delhi"
                autoComplete="off"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary h-[42px]" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner h-4 w-4" /> Searching…
              </>
            ) : (
              <>
                <Search size={16} /> Search
              </>
            )}
          </button>
        </form>
        <p className="mt-3 text-xs text-slate-500">
          Station matching is case-insensitive and exact — enter the full station name,
          e.g. “Gaya” or “Mumbai”.
        </p>
      </section>

      {error && <ErrorAlert message={error} className="mt-4" />}

      <div className="mt-5">
        {loading ? (
          <div className="card flex items-center justify-center gap-3 p-10 text-sm text-slate-500">
            <span className="spinner h-5 w-5 text-brand-600" /> Comparing fares…
          </div>
        ) : results === null ? (
          <EmptyState
            icon={Search}
            title="Search for a route"
            description="Enter an origin and destination to see trains and their fares."
          />
        ) : results.length === 0 ? (
          <EmptyState
            title="No trains on this route"
            description={
              searchedFor
                ? `We could not find any train from ${searchedFor.from} to ${searchedFor.to}.`
                : 'Try a different pair of stations.'
            }
          />
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-slate-500">
              {results.length} train{results.length === 1 ? '' : 's'} from{' '}
              <span className="font-semibold text-slate-700">{searchedFor.from}</span> to{' '}
              <span className="font-semibold text-slate-700">{searchedFor.to}</span>
            </p>

            {results.map((train) => (
              <article
                key={train.trainNo}
                className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
                    <TrainFront size={20} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900">{train.name}</h2>
                      <span className="badge badge-muted">#{train.trainNo}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
                      {train.fromStation}
                      <ArrowRight size={13} className="text-slate-400" />
                      {train.toStation}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {train.seatsAvailable > 0
                        ? `${train.seatsAvailable} seats available`
                        : 'Sold out'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Fare per seat</p>
                    <p className="text-xl font-bold text-slate-900">
                      {formatCurrency(train.fare)}
                    </p>
                  </div>
                  <Link
                    to={`/trains?q=${train.trainNo}`}
                    className="btn btn-primary btn-sm"
                  >
                    Book now <ArrowRight size={13} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
