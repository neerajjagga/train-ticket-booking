import { Link } from 'react-router-dom';
import { TrainFront } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="card w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
          <TrainFront size={26} />
        </span>
        <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-slate-400">
          404
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">This platform is empty</h1>
        <p className="mt-2 text-sm text-slate-500">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link to="/" className="btn btn-primary mt-6">
          Back to RailGo
        </Link>
      </div>
    </div>
  );
}
