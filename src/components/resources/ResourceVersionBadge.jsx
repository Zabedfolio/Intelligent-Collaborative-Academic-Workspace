'use client';

import { useState } from 'react';
import { Clock3 } from 'lucide-react';

export default function ResourceVersionBadge({ version = 1, versions = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const versionLabel = `v${Number(version).toFixed(1)}`;

  return (
    <div className="relative inline-flex">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-xs font-medium text-slate-300 transition hover:border-indigo-400/60 hover:text-indigo-200"
      >
        {versionLabel}
      </button>
      {isOpen && (
        <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-xl border border-slate-700 bg-slate-900 p-3 shadow-xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Version history</p>
          {versions.length > 0 ? (
            <ul className="space-y-2">
              {versions.map((item, index) => (
                <li key={item.id || `${item.version}-${index}`} className="flex items-start justify-between gap-3 text-sm">
                  <span className="font-medium text-slate-200">v{Number(item.version).toFixed(1)}</span>
                  {item.createdAt && (
                    <time className="text-right text-xs text-slate-500" dateTime={item.createdAt}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </time>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 text-xs leading-5 text-slate-400">
              <Clock3 size={14} className="shrink-0" />
              {versionLabel} is the current version. Earlier versions aren’t available.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
