import { Inbox } from 'lucide-react';

export default function EmptyState({ title, description, action, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <span className="rounded-2xl bg-slate-100 p-3 text-slate-400">
        <Icon size={24} />
      </span>
      <div>
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
        {description && <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}
