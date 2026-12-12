'use client';

import { Clock } from 'lucide-react';

function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Not synced yet';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Recently updated';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return 'just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} min${diffMinutes === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
}

export default function ContextLastUpdatedIndicator({
  contextLastUpdated,
  cumulativeFinalScope = false,
  examType = 'midterm'
}) {
  const relative = formatRelativeTime(contextLastUpdated);
  const exactTimestamp = contextLastUpdated
    ? new Date(contextLastUpdated).toLocaleString()
    : 'Awaiting first teacher resource sync';

  const scopeHint =
    examType === 'final' && cumulativeFinalScope
      ? 'Cumulative Final enabled: includes Midterm + Final + General materials.'
      : examType === 'final'
      ? 'Final scope: includes Final + General materials.'
      : 'Midterm scope: includes Midterm + General materials.';

  return (
    <div className="group relative inline-flex items-center">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
        <Clock size={12} className="shrink-0 text-emerald-600" />
        <span>Syllabus updated: {relative}</span>
      </span>

      <div
        role="tooltip"
        className="pointer-events-none invisible absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600 opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100"
      >
        <p className="font-semibold text-slate-800">Teacher Context Sync</p>
        <p className="mt-1 text-[11px] text-slate-500">Last synced: {exactTimestamp}</p>
        <p className="mt-1.5 border-t border-slate-100 pt-1.5 text-[11px] text-slate-600">
          {scopeHint}
        </p>
      </div>
    </div>
  );
}
