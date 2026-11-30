import type { ReactNode } from 'react';
import type { DataOrigin } from '../../types/dashboard';
import { DataBadge } from './DataBadge';

interface KpiCardProps {
  title: string;
  value: string | number | null | undefined;
  unit?: string;
  subtitle?: string;
  origin?: DataOrigin;
  accent?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'slate';
  icon?: ReactNode;
}

const ACCENT_RING: Record<NonNullable<KpiCardProps['accent']>, string> = {
  cyan: 'border-t-blue-800',
  emerald: 'border-t-emerald-700',
  amber: 'border-t-amber-700',
  rose: 'border-t-rose-700',
  slate: 'border-t-slate-600',
};

export function KpiCard({
  title,
  value,
  unit,
  subtitle,
  origin,
  accent = 'cyan',
  icon,
}: KpiCardProps) {
  const isMissing = value === null || value === undefined || value === '';

  return (
    <div
      className={`rounded-lg border border-slate-200 border-t-2 ${ACCENT_RING[accent]} bg-white p-4 shadow-xs`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        {icon ? <span className="text-slate-400">{icon}</span> : null}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-mono text-2xl font-semibold text-slate-900">
          {isMissing ? 'N/A' : value}
        </span>
        {!isMissing && unit ? (
          <span className="font-mono text-xs font-medium text-slate-500">{unit}</span>
        ) : null}
      </div>
      {subtitle ? <p className="mt-1.5 text-xs text-slate-600">{subtitle}</p> : null}
      {origin ? (
        <div className="mt-3">
          <DataBadge origin={origin} />
        </div>
      ) : null}
    </div>
  );
}
