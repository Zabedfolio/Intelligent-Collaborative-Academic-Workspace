'use client';

import { ShieldAlert, ShieldCheck, ShieldHalf } from 'lucide-react';

export default function ConfidenceMeter({ score = 0, groundingLevel = 'Moderate Grounding' }) {
  const normalized = Number(score) || 0;
  const pct = Math.round(normalized * 100);

  let styles = 'border-amber-200 bg-amber-50 text-amber-700';
  let Icon = ShieldHalf;

  if (groundingLevel === 'High Grounding' || normalized >= 0.8) {
    styles = 'border-emerald-200 bg-emerald-50 text-emerald-700';
    Icon = ShieldCheck;
  } else if (groundingLevel === 'Low Grounding' || normalized < 0.65) {
    styles = 'border-rose-200 bg-rose-50 text-rose-700';
    Icon = ShieldAlert;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}
      title={`Average vector similarity: ${pct}%`}
    >
      <Icon size={12} className="shrink-0" />
      <span>{groundingLevel}</span>
      {pct > 0 && <span className="opacity-75">({pct}%)</span>}
    </span>
  );
}
