import { CheckCircle2, XCircle } from 'lucide-react';

export default function StatusBadge({ status }) {
  const booked = status === 'BOOKED';

  return (
    <span className={`badge ${booked ? 'badge-success' : 'badge-danger'}`}>
      {booked ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
      {booked ? 'Booked' : 'Cancelled'}
    </span>
  );
}
