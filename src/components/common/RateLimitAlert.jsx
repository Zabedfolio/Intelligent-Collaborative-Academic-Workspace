'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, Clock, X } from 'lucide-react';

function formatCountdown(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export default function RateLimitAlert({
  rateLimitInfo,
  onResetReached,
  onDismiss
}) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!rateLimitInfo) return undefined;

    const computeRemaining = () => {
      if (rateLimitInfo.resetAt) {
        return Math.max(0, Math.ceil((new Date(rateLimitInfo.resetAt).getTime() - Date.now()) / 1000));
      }
      return Math.max(0, Number(rateLimitInfo.retryAfterSeconds) || 0);
    };

    setSecondsLeft(computeRemaining());

    const timer = setInterval(() => {
      const next = computeRemaining();
      setSecondsLeft(next);
      if (next <= 0) {
        clearInterval(timer);
        onResetReached?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [rateLimitInfo, onResetReached]);

  if (!rateLimitInfo) return null;

  const isDaily = rateLimitInfo.limitType === 'daily';

  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 shadow-xs"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-rose-600" />
        <div className="space-y-0.5">
          <p className="font-bold text-rose-900">
            {isDaily ? 'Daily Question Quota Reached' : 'Burst Rate Limit Reached'}
          </p>
          <p className="leading-relaxed text-rose-700">
            {rateLimitInfo.error || 'Too many requests in a short window. Please wait before sending another question.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 font-mono text-[11px] font-bold text-rose-700 whitespace-nowrap">
          <Clock size={12} />
          <span>Reset in {formatCountdown(secondsLeft)}</span>
        </span>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss rate limit notice"
            className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
