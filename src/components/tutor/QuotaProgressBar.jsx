'use client';

import { Gauge, ShieldAlert } from 'lucide-react';

export default function QuotaProgressBar({
  used = 0,
  limit = 100,
  remaining,
  resetAt
}) {
  const safeLimit = Math.max(1, Number(limit) || 100);
  const safeUsed = Math.min(safeLimit, Math.max(0, Number(used) || 0));
  const safeRemaining = remaining !== undefined ? Math.max(0, Number(remaining)) : Math.max(0, safeLimit - safeUsed);
  const usedPercent = Math.min(100, Math.round((safeUsed / safeLimit) * 100));

  const isExhausted = safeRemaining === 0;
  const isLow = !isExhausted && safeRemaining <= Math.ceil(safeLimit * 0.2);

  const barColor = isExhausted
    ? 'bg-rose-600'
    : isLow
    ? 'bg-amber-500'
    : 'bg-emerald-600';

  const pillClasses = isExhausted
    ? 'border-rose-200 bg-rose-50 text-rose-700'
    : isLow
    ? 'border-amber-200 bg-amber-50 text-amber-800'
    : 'border-slate-200 bg-slate-50 text-slate-700';

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
          {isExhausted ? (
            <ShieldAlert size={14} className="text-rose-600 shrink-0" />
          ) : (
            <Gauge size={14} className="text-brand shrink-0" />
          )}
          <span>Daily AI Tutor Allowance</span>
        </div>

        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${pillClasses}`}>
          {safeRemaining} / {safeLimit} questions remaining today
        </span>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${usedPercent}%` }}
        />
      </div>

      {resetAt && (
        <p className="mt-1.5 text-[10px] text-slate-400">
          Window resets: {new Date(resetAt).toLocaleString()}
        </p>
      )}
    </div>
  );
}
