'use client';

import { useEffect, useState } from 'react';
import { BarChart3, LoaderCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../../components/common/Navbar';
import Footer from '../../../components/common/Footer';
import TokenSavingsCard from '../../../components/dashboard/TokenSavingsCard';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

const FALLBACK_SUMMARY = {
  totalSpendUsd: 53.09,
  projectedMonthlyCostUsd: 62.65,
  cacheSavingsUsd: 19.31,
  totalQueries: 1165,
  totalCacheHits: 429,
  cacheHitRatePercent: 36.8,
  overallSavingsPercent: 97.45,
  capStatus: {
    monthlyCapUsd: 100,
    utilizationPercent: 53.1,
    alertLevel: 'normal',
    alertMessage: 'Institutional AI expenditure is within the configured monthly budget.'
  },
  comparisonSeries: [
    { label: 'Week 1', baselineTokens: 18500000, icawActualTokens: 495000 },
    { label: 'Week 2', baselineTokens: 24200000, icawActualTokens: 612000 },
    { label: 'Week 3', baselineTokens: 29800000, icawActualTokens: 690000 },
    { label: 'Week 4', baselineTokens: 33400000, icawActualTokens: 785000 }
  ],
  courseBreakdown: [
    {
      courseId: 'cs401',
      courseCode: 'CS401',
      courseName: 'Advanced Machine Learning & Neural Networks',
      department: 'CSE',
      queryType: 'tutor',
      queries: 420,
      cacheHits: 168,
      baselineTokens: 42000000,
      actualTokens: 840000,
      savingsPercent: 98.0,
      spendUsd: 18.42
    },
    {
      courseId: 'cs302',
      courseCode: 'CS302',
      courseName: 'Data Structures & Algorithms',
      department: 'CSE',
      queryType: 'exam_gen',
      queries: 310,
      cacheHits: 112,
      baselineTokens: 26350000,
      actualTokens: 582500,
      savingsPercent: 97.79,
      spendUsd: 14.15
    }
  ]
};

export default function AdminCostsPage() {
  const [summary, setSummary] = useState(FALLBACK_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [savingCap, setSavingCap] = useState(false);

  async function loadSummary() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/analytics/admin/cost-summary`, {
        credentials: 'include'
      });
      const payload = await res.json();
      if (res.ok && payload?.data) {
        setSummary(payload.data);
      }
    } catch {
      // Keep fallback data if backend is offline
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSummary();
  }, []);

  async function handleUpdateCap(monthlyCapUsd) {
    setSavingCap(true);
    try {
      const res = await fetch(`${API_BASE_URL}/analytics/admin/spending-cap`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ monthlyCapUsd })
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to update spending cap');

      setSummary((prev) => ({
        ...prev,
        capStatus: payload.data
      }));
      toast.success(payload.message || `Monthly cap set to $${monthlyCapUsd}`);
    } catch (err) {
      toast.error(err.message || 'Could not update spending cap.');
    } finally {
      setSavingCap(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-8 pt-28 pb-16 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand border border-brand/20">
              <BarChart3 size={22} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Institutional AI Cost & Token Savings Analytics
              </h1>
              <p className="text-xs text-slate-500">
                Track expenditure, cache hit savings, and token reduction against the paste-full-document baseline.
              </p>
            </div>
          </div>

          {loading && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <LoaderCircle size={14} className="animate-spin text-brand" />
              <span>Syncing metrics...</span>
            </span>
          )}
        </div>

        <TokenSavingsCard
          summary={summary}
          onUpdateCap={handleUpdateCap}
          isSavingCap={savingCap}
        />
      </main>

      <Footer />
    </div>
  );
}
