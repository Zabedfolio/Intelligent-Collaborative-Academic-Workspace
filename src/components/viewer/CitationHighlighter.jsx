'use client';

import { Sparkles } from 'lucide-react';

/**
 * Highlights the cited paragraph or bounding box on the target PDF page.
 * Supports explicit normalized boundingBox ({ x, y, width, height } in %)
 * or renders a prominent citation highlight band on the target page.
 */
export default function CitationHighlighter({
  isTargetPage = false,
  pageNo = 1,
  snippet = '',
  boundingBox = null
}) {
  if (!isTargetPage) return null;

  const boxStyle = boundingBox
    ? {
        left: `${boundingBox.x ?? 8}%`,
        top: `${boundingBox.y ?? 24}%`,
        width: `${boundingBox.width ?? 84}%`,
        height: `${boundingBox.height ?? 14}%`
      }
    : {
        left: '6%',
        top: '22%',
        width: '88%',
        height: '16%'
      };

  return (
    <div
      aria-label={`Highlighted citation on page ${pageNo}`}
      style={boxStyle}
      className="pointer-events-none absolute z-20 rounded-lg border-2 border-amber-400 bg-amber-300/25 shadow-[0_0_0_4px_rgba(251,191,36,0.16)] transition-all duration-300"
    >
      <div className="absolute -top-6 left-0 inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm whitespace-nowrap">
        <Sparkles size={10} />
        <span>Cited Passage • Page {pageNo}</span>
      </div>

      {snippet && !boundingBox && (
        <div className="absolute inset-x-2 bottom-1.5 truncate rounded bg-amber-50/95 px-2 py-0.5 text-[10px] font-medium text-amber-950 shadow-2xs">
          “{snippet}”
        </div>
      )}
    </div>
  );
}
