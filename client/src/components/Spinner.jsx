export function Spinner({ size = 'h-5 w-5' }) {
  return <span className={`spinner ${size}`} role="status" aria-label="Loading" />;
}

export function FullPageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-500">
      <span className="spinner h-8 w-8 text-brand-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
