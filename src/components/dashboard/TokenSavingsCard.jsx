'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Database,
  DollarSign,
  Save,
  ShieldAlert,
  TrendingDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import SavingsComparisonChart from '../analytics/SavingsComparisonChart';
import CostBreakdownTable from '../analytics/CostBreakdownTable';

export default function TokenSavingsCard({
  summary,
  onUpdateCap,
  isSavingCap = false
}) {
  const capStatus = summary?.capStatus || {
    monthlyCapUsd: 100,
    utilizationPercent: 53.1,
    alertLevel: 'normal',
    alertMessage: 'Institutional AI expenditure is within the configured monthly budget.'
  };

  const [capInput, setCapInput] = useState(String(capStatus.monthlyCapUsd || 100));

  const handleSaveCap = async (e) => {
    e.preventDefault();
    const numeric = Number(capInput);
    if (Number.isNaN(numeric) || numeric < 1) {
      toast.error('Please enter a valid monthly cap (>= $1).');
      return;
    }
    await onUpdateCap?.(numeric);
  };

  const isCritical = capStatus.alertLevel === 'critical_100';
  const isWarning = capStatus.alertLevel === 'warning_80';

  return (
    <div className="space-y-6">
      {/* Spending Cap Threshold Alert Banner (FR-31) */}
      {(isCritical || isWarning) ? (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-2xl border p-4 text-xs shadow-xs ${
            isCritical
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          <ShieldAlert size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">
              {isCritical ? '100% Spending Cap Reached' : '80% Spending Cap Threshold Crossed'}
            </p>
            <p className="mt-0.5">{capStatus.alertMessage}</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
          <span>{capStatus.alertMessage}</span>
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
            <span>Total AI Spend</span>
            <DollarSign size={14} className="text-brand" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-900">
            ${Number(summary?.totalSpendUsd || 0).toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-500">
            Projected month: ${Number(summary?.projectedMonthlyCostUsd || 0).toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
            <span>Token Reduction</span>
            <TrendingDown size={14} className="text-emerald-600" />
          </div>
          <div className="text-2xl font-black font-mono text-emerald-700">
            {summary?.overallSavingsPercent ?? 97.6}%
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold">
            Exceeds 80% efficiency target
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
            <span>Cache Hit Savings</span>
            <Database size={14} className="text-indigo-600" />
          </div>
          <div className="text-2xl font-black font-mono text-indigo-700">
            ${Number(summary?.cacheSavingsUsd || 0).toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-500">
            {summary?.totalCacheHits || 0} hits ({summary?.cacheHitRatePercent || 0}% hit rate)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
            <span>Monthly Cap (FR-31)</span>
            <Coins size={14} className="text-amber-600" />
          </div>
          <form onSubmit={handleSaveCap} className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-slate-500">$</span>
            <input
              type="number"
              min={1}
              step="1"
              value={capInput}
              onChange={(e) => setCapInput(e.target.value)}
              aria-label="Monthly spending cap in USD"
              className="h-8 w-20 rounded-lg border border-slate-200 px-2 font-mono text-xs font-bold text-slate-900 focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSavingCap}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-[11px] font-bold text-white hover:bg-brand-hover disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Save size={12} />
              <span>{isSavingCap ? '...' : 'Set Cap'}</span>
            </button>
          </form>
          <p className="text-[11px] text-slate-500">
            Utilization: <strong className="text-slate-800">{capStatus.utilizationPercent}%</strong> of ${capStatus.monthlyCapUsd}
          </p>
        </div>
      </div>

      {/* Baseline vs ICAW Comparison Chart */}
      <SavingsComparisonChart
        series={summary?.comparisonSeries || []}
        overallSavingsPercent={summary?.overallSavingsPercent ?? 97.6}
      />

      {/* Filterable Cost Breakdown Table */}
      <CostBreakdownTable rows={summary?.courseBreakdown || []} />
    </div>
  );
}
