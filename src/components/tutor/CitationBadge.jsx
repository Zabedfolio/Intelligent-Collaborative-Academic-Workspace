'use client';

import { useState } from 'react';
import { BookOpen } from 'lucide-react';

export default function CitationBadge({ citation, onSelect }) {
  const [pinned, setPinned] = useState(false);

  if (!citation) return null;
  const label = `Slide/Page ${citation.pageNo || 1} — ${citation.resourceTitle || 'Course Material'}`;

  return (
    <span className="group relative inline-flex items-center align-baseline">
      <button
        type="button"
        onClick={() => {
          setPinned((prev) => !prev);
          onSelect?.(citation);
        }}
        className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100"
      >
        <BookOpen size={11} className="shrink-0 text-indigo-500" />
        <span>[{label}]</span>
      </button>

      {citation.snippet && (
        <span
          role="tooltip"
          className={`absolute bottom-full left-0 z-40 mb-2 w-72 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs text-slate-600 shadow-xl transition-all ${
            pinned
              ? 'visible opacity-100'
              : 'pointer-events-none invisible opacity-0 group-hover:visible group-hover:opacity-100'
          }`}
        >
          <span className="block font-semibold text-slate-800">{label}</span>
          <span className="mt-1 block line-clamp-4 text-[11px] leading-relaxed text-slate-500">
            “{citation.snippet}…”
          </span>
        </span>
      )}
    </span>
  );
}
