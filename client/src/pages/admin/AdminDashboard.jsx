import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  IndianRupee,
  RefreshCw,
  Ticket,
  TrainFront,
  Undo2,
  Users
} from 'lucide-react';
import api, { getErrorMessage } from '../../api/client.js';
import PageHeader from '../../components/PageHeader.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { formatCurrency } from '../../utils/format.js';

const CARD_STYLES = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-100',
  sky: 'bg-sky-50 text-sky-700 ring-sky-100',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-700 ring-amber-100',
  rose: 'bg-rose-50 text-rose-700 ring-rose-100'
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    else setRefreshing(true);
    setError('');

    try {
      const [statsResponse, routesResponse] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/popular-routes')
      ]);
      setStats(statsResponse.data);
      setRoutes(routesResponse.data.routes);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load dashboard data.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cards = stats
    ? [
        {
          label: 'Trains in service',
          value: stats.trains,
          icon: TrainFront,
          tone: 'brand'
        },
        {
          label: 'Customers',
          value: stats.customers,
          icon: Users,
          tone: 'sky'
        },
        {
          label: 'Active bookings',
          value: stats.activeBookings,
          icon: Ticket,
          tone: 'emerald'
        },
        {
          label: 'Revenue (booked)',
          value: formatCurrency(stats.revenue),
          icon: IndianRupee,
          tone: 'amber'
        },
        {
          label: 'Total refunded',
          value: formatCurrency(stats.totalRefunded),
          icon: Undo2,
          tone: 'rose'
        }
      ]
    : [];

  return (
    <div>
      <PageHeader
        title="Admin dashboard"
        subtitle="Network health, revenue, and the routes customers love."
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => load(false)}
              disabled={refreshing}
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
            <Link to="/admin/trains" className="btn btn-primary">
              Manage trains <ArrowRight size={15} />
            </Link>
          </>
        }
      />

      {error && <ErrorAlert message={error} onRetry={() => load()} className="mb-4" />}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[0, 1, 2, 3, 4].map((key) => (
            <div key={key} className="card animate-pulse p-5">
              <div className="h-9 w-9 rounded-xl bg-slate-100" />
              <div className="mt-4 h-3 w-20 rounded bg-slate-100" />
              <div className="mt-2 h-6 w-24 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="card p-5">
              <span
                className={`inline-flex rounded-xl p-2.5 ring-1 ring-inset ${CARD_STYLES[tone]}`}
              >
                <Icon size={18} />
              </span>
              <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                {label}
              </p>
              <p className="mt-1 truncate text-xl font-bold text-slate-900" title={String(value)}>
                {value}
              </p>
            </div>
          ))}
        </div>
      )}

      <section className="card mt-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Popular routes</h2>
            <p className="text-sm text-slate-500">
              Top 5 routes by total seats in confirmed bookings.
            </p>
          </div>
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
          >
            All bookings <ArrowRight size={12} />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 px-5 py-10 text-sm text-slate-500">
            <span className="spinner h-5 w-5 text-brand-600" /> Loading routes…
          </div>
        ) : routes.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={Ticket}
              title="No bookings yet"
              description="Popular routes will appear once customers start booking tickets."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Rank</th>
                  <th className="th">Route</th>
                  <th className="th">Total seats</th>
                  <th className="th">Bookings</th>
                  <th className="th">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {routes.map((route, index) => (
                  <tr key={`${route.fromStation}-${route.toStation}`} className="hover:bg-slate-50/70">
                    <td className="td">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                        {index + 1}
                      </span>
                    </td>
                    <td className="td font-semibold text-slate-900">
                      {route.fromStation}
                      <span className="mx-1.5 text-slate-400">→</span>
                      {route.toStation}
                    </td>
                    <td className="td">{route.totalSeats}</td>
                    <td className="td">{route.totalBookings}</td>
                    <td className="td">{formatCurrency(route.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
