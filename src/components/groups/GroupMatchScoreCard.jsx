'use client';

import { Calendar, Sparkles, TrendingUp } from 'lucide-react';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatSlot({ day, hour }) {
  const dayLabel = DAY_NAMES[day] || 'Day';
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${dayLabel} ${h12}:00 ${suffix}`;
}

export default function GroupMatchScoreCard({ group }) {
  if (!group) return null;

  const fitnessPct = Math.round((Number(group.fitnessScore) || 0) * 100);
  const availPct = Math.round((Number(group.availabilityOverlapScore) || 0) * 100);
  const compPct = Math.round((Number(group.skillComplementarityScore) || 0) * 100);
  const slots = group.commonAvailabilitySlots || [];
  const topics = group.complementaryTopics || [];

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
          <TrendingUp size={14} className="text-brand" />
          <span>Match Breakdown</span>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
          {fitnessPct}% Overall Match
        </span>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">Schedule Compatibility</span>
            <span className="font-bold text-slate-900">{availPct}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-500"
              style={{ width: `${Math.min(100, availPct)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {slots.length} overlapping weekly hour{slots.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">Skill Complementarity</span>
            <span className="font-bold text-slate-900">{compPct}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${Math.min(100, compPct)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {topics.length} complementary topic{topics.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {slots.length > 0 && (
        <div className="mt-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <Calendar size={12} />
            <span>Common Free Time Slots</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {slots.slice(0, 6).map((slot, idx) => (
              <span
                key={`${slot.day}-${slot.hour}-${idx}`}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
              >
                {formatSlot(slot)}
              </span>
            ))}
          </div>
        </div>
      )}

      {topics.length > 0 && (
        <div className="mt-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <Sparkles size={12} />
            <span>Complementary Strengths</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {topics.map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
