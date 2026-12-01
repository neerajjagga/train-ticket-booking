import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, RefreshCw, TrainFront, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import TrainFormModal from '../../components/TrainFormModal.jsx';
import { formatCurrency } from '../../utils/format.js';

export default function AdminTrains() {
  const toast = useToast();

  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadTrains = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    else setRefreshing(true);
    setError('');

    try {
      const { data } = await api.get('/trains');
      setTrains(data.trains);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load trains.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTrains();
  }, [loadTrains]);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(train) {
    setEditing(train);
    setFormOpen(true);
  }

  function handleSaved() {
    toast.success(editing ? 'Train updated successfully.' : 'Train added successfully.');
    setFormOpen(false);
    setEditing(null);
    loadTrains(false);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/trains/${deleteTarget.trainNo}`);
      toast.success(`Train ${deleteTarget.trainNo} deleted.`);
      setDeleteTarget(null);
      loadTrains(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete this train.'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Manage trains"
        subtitle="Add services, adjust seats and fares, or retire a train."
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => loadTrains(false)}
              disabled={refreshing}
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Add train
            </button>
          </>
        }
      />

      {error && <ErrorAlert message={error} onRetry={() => loadTrains()} className="mb-4" />}

      {loading ? (
        <div className="card flex items-center justify-center gap-3 p-10 text-sm text-slate-500">
          <span className="spinner h-5 w-5 text-brand-600" /> Loading trains…
        </div>
      ) : trains.length === 0 && !error ? (
        <EmptyState
          icon={TrainFront}
          title="No trains in the network"
          description="Add the first service so customers can start booking."
          action={
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
              <Plus size={14} /> Add train
            </button>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Train</th>
                  <th className="th">Route</th>
                  <th className="th">Seats</th>
                  <th className="th">Fare</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trains.map((train) => (
                  <tr key={train.trainNo} className="hover:bg-slate-50/70">
                    <td className="td">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                          <TrainFront size={16} />
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">{train.name}</p>
                          <p className="text-xs text-slate-500">#{train.trainNo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td whitespace-nowrap">
                      {train.fromStation} → {train.toStation}
                    </td>
                    <td className="td">
                      <span
                        className={`badge ${
                          train.seatsAvailable <= 0
                            ? 'badge-danger'
                            : train.seatsAvailable <= 10
                              ? 'badge-warn'
                              : 'badge-success'
                        }`}
                      >
                        {train.seatsAvailable}
                      </span>
                    </td>
                    <td className="td whitespace-nowrap">{formatCurrency(train.fare)}</td>
                    <td className="td">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(train)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteTarget(train)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <TrainFormModal
        open={formOpen}
        train={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        title={`Delete train ${deleteTarget?.trainNo ?? ''}?`}
        confirmLabel="Delete train"
        loading={deleting}
      >
        {deleteTarget && (
          <div className="space-y-2">
            <p>
              <strong>{deleteTarget.name}</strong> ({deleteTarget.fromStation} →{' '}
              {deleteTarget.toStation}) will be removed from the network.
            </p>
            <p>
              Deletion is blocked while the train has <strong>upcoming BOOKED tickets</strong>.
              Cancel those bookings first.
            </p>
            <p className="text-xs text-slate-500">
              Past and cancelled bookings are kept as historical records.
            </p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
