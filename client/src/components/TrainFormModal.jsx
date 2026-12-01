import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client.js';
import Modal from './Modal.jsx';
import { Spinner } from './Spinner.jsx';

const EMPTY_FORM = {
  trainNo: '',
  name: '',
  fromStation: '',
  toStation: '',
  seatsAvailable: '',
  fare: ''
};

export default function TrainFormModal({ open, train, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(train);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    setForm(
      train
        ? {
            trainNo: String(train.trainNo),
            name: train.name,
            fromStation: train.fromStation,
            toStation: train.toStation,
            seatsAvailable: String(train.seatsAvailable),
            fare: String(train.fare)
          }
        : EMPTY_FORM
    );
  }, [open, train]);

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const trainNo = Number(form.trainNo);
    const seatsAvailable = Number(form.seatsAvailable);
    const fare = Number(form.fare);

    if (!Number.isInteger(trainNo) || trainNo <= 0) {
      setError('Train number must be a positive whole number.');
      return;
    }
    if (!form.name.trim()) {
      setError('Train name is required.');
      return;
    }
    if (!form.fromStation.trim() || !form.toStation.trim()) {
      setError('Both origin and destination stations are required.');
      return;
    }
    if (form.fromStation.trim().toLowerCase() === form.toStation.trim().toLowerCase()) {
      setError('Origin and destination stations must be different.');
      return;
    }
    if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
      setError('Seats available must be a whole number of 0 or more.');
      return;
    }
    if (!Number.isFinite(fare) || fare < 0) {
      setError('Fare must be 0 or more.');
      return;
    }

    const payload = {
      trainNo,
      name: form.name.trim(),
      fromStation: form.fromStation.trim(),
      toStation: form.toStation.trim(),
      seatsAvailable,
      fare
    };

    setSaving(true);
    try {
      const { data } = isEdit
        ? await api.put(`/trains/${train.trainNo}`, payload)
        : await api.post('/trains', payload);
      onSaved(data.train);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title={isEdit ? `Edit train ${train.trainNo}` : 'Add a new train'}
      description={
        isEdit
          ? 'The train number is permanent. Seats and fare updates apply immediately.'
          : 'Create a new service that customers can book.'
      }
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button type="submit" form="train-form" className="btn btn-primary" disabled={saving}>
            {saving && <Spinner size="h-4 w-4" />}
            {isEdit ? 'Save changes' : 'Add train'}
          </button>
        </>
      }
    >
      <form id="train-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="train-no">
            Train number
          </label>
          <input
            id="train-no"
            className="input"
            type="number"
            min="1"
            step="1"
            value={form.trainNo}
            onChange={update('trainNo')}
            disabled={isEdit}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="train-name">
            Train name
          </label>
          <input
            id="train-name"
            className="input"
            value={form.name}
            onChange={update('name')}
            placeholder="e.g. Rajdhani Express"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="train-from">
            From station
          </label>
          <input
            id="train-from"
            className="input"
            value={form.fromStation}
            onChange={update('fromStation')}
            placeholder="e.g. Gaya"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="train-to">
            To station
          </label>
          <input
            id="train-to"
            className="input"
            value={form.toStation}
            onChange={update('toStation')}
            placeholder="e.g. Delhi"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="train-seats">
            Seats available
          </label>
          <input
            id="train-seats"
            className="input"
            type="number"
            min="0"
            step="1"
            value={form.seatsAvailable}
            onChange={update('seatsAvailable')}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="train-fare">
            Fare per seat (₹)
          </label>
          <input
            id="train-fare"
            className="input"
            type="number"
            min="0"
            step="1"
            value={form.fare}
            onChange={update('fare')}
            required
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 sm:col-span-2"
          >
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
