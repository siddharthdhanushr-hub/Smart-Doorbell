import { Activity, Clock, Database, FlaskConical } from 'lucide-react';
import type { DataOrigin } from '../../types/dashboard';

const CONFIG: Record<
  DataOrigin,
  { label: string; classes: string; Icon: typeof Database }
> = {
  live_api: {
    label: 'Live API (Flask)',
    classes: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    Icon: Activity,
  },
  recorded: {
    label: 'Recorded Hardware Data',
    classes: 'border-blue-200 bg-blue-50 text-blue-900',
    Icon: Database,
  },
  mock: {
    label: 'Mock / Simulated Data',
    classes: 'border-amber-300 bg-amber-50 text-amber-800',
    Icon: FlaskConical,
  },
  awaiting: {
    label: 'Awaiting Results',
    classes: 'border-slate-300 bg-slate-100 text-slate-700',
    Icon: Clock,
  },
};

export function DataBadge({ origin, customLabel }: { origin: DataOrigin; customLabel?: string }) {
  const { label, classes, Icon } = CONFIG[origin];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-xs font-medium tracking-tight ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{customLabel ?? label}</span>
    </span>
  );
}
