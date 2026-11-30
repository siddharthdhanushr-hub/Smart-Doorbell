import { AlertTriangle, Clock, FlaskConical } from 'lucide-react';

interface EmptyAwaitingCardProps {
  title: string;
  description: string;
  expectedFiles?: string[];
  variant?: 'awaiting' | 'error' | 'empty';
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyAwaitingCard({
  title,
  description,
  expectedFiles,
  variant = 'awaiting',
  actionLabel,
  onAction,
}: EmptyAwaitingCardProps) {
  const Icon = variant === 'error' ? AlertTriangle : Clock;
  const borderClass =
    variant === 'error'
      ? 'border-rose-300 bg-rose-50'
      : 'border-slate-300 bg-slate-50';

  return (
    <div className={`rounded-lg border border-dashed p-6 ${borderClass}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-md border border-slate-200 bg-white p-2 text-slate-600">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600">{description}</p>
            {expectedFiles && expectedFiles.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {expectedFiles.map((f) => (
                  <code
                    key={f}
                    className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-blue-900"
                  >
                    {f}
                  </code>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>{actionLabel}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
