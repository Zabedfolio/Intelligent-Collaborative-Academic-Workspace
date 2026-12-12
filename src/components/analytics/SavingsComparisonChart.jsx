'use client';

import { BarChart3, TrendingDown } from 'lucide-react';

function formatTokens(n) {
  const num = Number(n) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

export default function SavingsComparisonChart({
  series = [],
  overallSavingsPercent = 97.6
}) {
  const maxBaseline = Math.max(
    1,
    ...series.map((item) => Math.max(Number(item.baselineTokens) || 0, Number(item.icawActualTokens) || 0))
  );

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand border border-brand/20">
            <BarChart3 size={18} />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Baseline vs. ICAW Top-K Token Consumption
            </h3>
            <p className="text-xs text-slate-500">
              Paste-the-full-document (~100K tokens/query) vs. shared course RAG context (~2K tokens/query).
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
          <TrendingDown size={14} />
          <span>{overallSavingsPercent}% Token Reduction</span>
        </span>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-600">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-slate-300" />
          <span>Paste-Full-Document Baseline</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-emerald-600" />
          <span>ICAW Shared Context + Cache</span>
        </div>
      </div>

      {/* Grouped Bar Chart */}
      <div className="space-y-4 pt-1">
        {series.map((point) => {
          const basePct = Math.max(4, Math.round(((Number(point.baselineTokens) || 0) / maxBaseline) * 100));
          const icawPct = Math.max(2, Math.round(((Number(point.icawActualTokens) || 0) / maxBaseline) * 100));
          const pointSavings =
            point.baselineTokens > 0
              ? (((point.baselineTokens - point.icawActualTokens) / point.baselineTokens) * 100).toFixed(1)
              : '0.0';

          return (
            <div key={point.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">{point.label}</span>
                <span className="font-mono text-[11px] font-semibold text-emerald-700">
                  Saved {pointSavings}%
                </span>
              </div>

              <div className="space-y-1.5 rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-slate-400 transition-all duration-500"
                      style={{ width: `${basePct}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-mono text-[11px] font-semibold text-slate-600">
                    {formatTokens(point.baselineTokens)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                      style={{ width: `${icawPct}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-mono text-[11px] font-bold text-emerald-700">
                    {formatTokens(point.icawActualTokens)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
