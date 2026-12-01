import { useEffect, useState } from 'react';
import { CreditCard, Lock } from 'lucide-react';
import Modal from './Modal.jsx';
import { Spinner } from './Spinner.jsx';
import { getErrorMessage } from '../api/client.js';
import { formatCurrency, formatDate } from '../utils/format.js';

const DEMO_CARD = {
  number: '4242 4242 4242 4242',
  expiry: '12/30',
  cvv: '123'
};

export default function PaymentModal({
  open,
  onClose,
  summary,
  passengerName = '',
  onConfirm
}) {
  const [card, setCard] = useState({ name: '', ...DEMO_CARD });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSubmitting(false);
    setCard({ name: passengerName, ...DEMO_CARD });
  }, [open, passengerName]);

  if (!summary) return null;

  const amount = Number(summary.amount) || 0;

  function update(field) {
    return (event) => setCard((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const digits = card.number.replace(/\D/g, '');
    if (!card.name.trim()) {
      setError('Enter the cardholder name.');
      return;
    }
    if (digits.length < 12) {
      setError('Enter a valid card number (at least 12 digits).');
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) {
      setError('Expiry must be in MM/YY format.');
      return;
    }
    if (!/^\d{3,4}$/.test(card.cvv)) {
      setError('CVV must be 3 or 4 digits.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onConfirm();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : onClose}
      title="Secure payment"
      description="Simulated payment — no real money is charged."
      size="md"
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="payment-form"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Spinner size="h-4 w-4" /> Processing…
              </>
            ) : (
              <>
                <Lock size={16} /> Pay {formatCurrency(amount)}
              </>
            )}
          </button>
        </>
      }
    >
      <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-slate-900">{summary.trainName}</p>
            <p className="text-xs text-slate-500">Train #{summary.trainNo}</p>
          </div>
          <span className="badge badge-muted">
            {summary.seats} seat{summary.seats === 1 ? '' : 's'}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Route</dt>
            <dd className="font-medium text-slate-800">
              {summary.fromStation} → {summary.toStation}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Journey date</dt>
            <dd className="font-medium text-slate-800">{formatDate(summary.journeyDate)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Fare</dt>
            <dd className="font-medium text-slate-800">
              {formatCurrency(summary.fare)} × {summary.seats}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Total</dt>
            <dd className="text-lg font-bold text-slate-900">{formatCurrency(amount)}</dd>
          </div>
        </dl>
      </div>

      <form id="payment-form" onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div>
          <label className="label" htmlFor="card-name">
            Cardholder name
          </label>
          <input
            id="card-name"
            className="input"
            value={card.name}
            onChange={update('name')}
            autoComplete="cc-name"
            placeholder="Name on card"
          />
        </div>

        <div>
          <label className="label" htmlFor="card-number">
            Card number
          </label>
          <div className="relative">
            <CreditCard
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="card-number"
              className="input pl-9"
              value={card.number}
              onChange={update('number')}
              inputMode="numeric"
              autoComplete="cc-number"
              maxLength={19}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="card-expiry">
              Expiry (MM/YY)
            </label>
            <input
              id="card-expiry"
              className="input"
              value={card.expiry}
              onChange={update('expiry')}
              autoComplete="cc-exp"
              maxLength={5}
              placeholder="MM/YY"
            />
          </div>
          <div>
            <label className="label" htmlFor="card-cvv">
              CVV
            </label>
            <input
              id="card-cvv"
              type="password"
              className="input"
              value={card.cvv}
              onChange={update('cvv')}
              autoComplete="cc-csc"
              maxLength={4}
              placeholder="123"
            />
          </div>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-slate-400">
          <Lock size={12} />
          Demo card is pre-filled. Card details never leave this page.
        </p>

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
