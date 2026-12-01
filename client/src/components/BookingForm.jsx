import { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { formatCurrency, todayInputValue } from '../utils/format.js';

export default function BookingForm({ train, onBook }) {
  const [journeyDate, setJourneyDate] = useState('');
  const [seats, setSeats] = useState(1);
  const [error, setError] = useState('');

  const seatCount = Number(seats) || 0;
  const total = train.fare * seatCount;

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!journeyDate) {
      setError('Choose a journey date.');
      return;
    }
    if (!Number.isInteger(seatCount) || seatCount < 1) {
      setError('Seats must be at least 1.');
      return;
    }
    if (seatCount > train.seatsAvailable) {
      setError('Not enough seats available for this train.');
      return;
    }

    onBook({ journeyDate, seats: seatCount, amount: total });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_130px_auto] lg:items-end">
        <div>
          <label className="label" htmlFor={`journey-${train.trainNo}`}>
            Journey date
          </label>
          <input
            id={`journey-${train.trainNo}`}
            type="date"
            className="input"
            min={todayInputValue()}
            value={journeyDate}
            onChange={(event) => setJourneyDate(event.target.value)}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor={`seats-${train.trainNo}`}>
            Seats
          </label>
          <input
            id={`seats-${train.trainNo}`}
            type="number"
            className="input"
            min="1"
            max={train.seatsAvailable}
            step="1"
            value={seats}
            onChange={(event) => setSeats(event.target.value)}
            required
          />
        </div>
        <div>
          <p className="mb-1.5 text-xs text-slate-500">
            {formatCurrency(train.fare)} × {seatCount || 0} seat(s)
          </p>
          <button type="submit" className="btn btn-primary w-full whitespace-nowrap">
            <CreditCard size={16} />
            Pay &amp; Book
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-sm">
        <span className="text-slate-500">Total payable</span>
        <span className="text-base font-bold text-slate-900">{formatCurrency(total)}</span>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-rose-600">
          {error}
        </p>
      )}
    </form>
  );
}
