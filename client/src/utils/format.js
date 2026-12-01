export function formatCurrency(value) {
  const amount = Number(value) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(amount);
}

/** Accepts a YYYY-MM-DD string, an ISO string, or a Date and formats it in UTC. */
export function formatDate(value) {
  if (!value) return '—';

  let date;
  if (typeof value === 'string') {
    const isoDay = value.slice(0, 10);
    const [year, month, day] = isoDay.split('-').map(Number);
    if (!year || !month || !day) return '—';
    date = new Date(Date.UTC(year, month - 1, day));
  } else {
    date = value;
  }

  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

export function todayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Mirrors the server's cancellation policy for the confirmation dialog. */
export function getRefundPreview(booking) {
  if (!booking) return { allowed: false, days: null, refund: 0 };

  const journey = new Date(booking.journeyDate);
  const now = new Date();
  const days = Math.round(
    (Date.UTC(
      journey.getUTCFullYear(),
      journey.getUTCMonth(),
      journey.getUTCDate()
    ) -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
      86_400_000
  );

  if (days < 1) return { allowed: false, days, refund: 0 };

  return {
    allowed: true,
    days,
    refund: days >= 3 ? booking.amount : Math.round(booking.amount * 50) / 100
  };
}

export function shortPnr(pnr) {
  if (!pnr) return '—';
  return pnr.slice(0, 8).toUpperCase();
}

export function fullName(user) {
  if (!user) return 'Passenger';
  return [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || 'Passenger';
}

export function initials(user) {
  if (!user) return 'PS';
  const first = user.firstName?.[0] || '';
  const last = user.lastName?.[0] || '';
  return (first + last || user.email?.[0] || 'P').toUpperCase();
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
