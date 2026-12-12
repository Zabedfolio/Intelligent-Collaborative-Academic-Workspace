'use client';

import { useEffect, useState } from 'react';
import {
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  LoaderCircle,
  ShieldCheck,
  X
} from 'lucide-react';
import PdfViewer from './PdfViewer';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

export default function IntegratedDocViewerModal({
  isOpen,
  onClose,
  citation
}) {
  const [viewMeta, setViewMeta] = useState(null);
  const [loadingUrl, setLoadingUrl] = useState(false);
  const [error, setError] = useState('');
  const [jumpSeed, setJumpSeed] = useState(0);

  const targetPage = Math.max(1, Number(citation?.pageNo) || 1);
  const resourceId = citation?.resourceId || 'sample-lecture';
  const resourceTitle = citation?.resourceTitle || 'Course Lecture Material';

  // Fetch temporary 15-minute presigned URL when citation opens
  useEffect(() => {
    if (!isOpen || !citation) return undefined;

    let cancelled = false;
    async function fetchPresignedUrl() {
      setLoadingUrl(true);
      setError('');
      try {
        const params = new URLSearchParams({ title: resourceTitle });
        const res = await fetch(
          `${API_BASE_URL}/resources/${encodeURIComponent(resourceId)}/view-url?${params.toString()}`,
          { credentials: 'include' }
        );
        const payload = await res.json();
        if (!res.ok || !payload?.data?.viewUrl) {
          throw new Error(payload?.error || 'Failed to obtain presigned document URL.');
        }

        if (!cancelled) {
          let finalUrl = payload.data.viewUrl;
          if (citation?.snippet && finalUrl.includes('/stream?')) {
            finalUrl += `&snippet=${encodeURIComponent(citation.snippet)}`;
          }
          setViewMeta({ ...payload.data, viewUrl: finalUrl });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load source document.');
        }
      } finally {
        if (!cancelled) setLoadingUrl(false);
      }
    }

    fetchPresignedUrl();
    return () => {
      cancelled = true;
    };
  }, [isOpen, resourceId, resourceTitle, citation]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !citation) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Source Document Viewer: ${resourceTitle}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-2 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Top Modal Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand border border-brand/20">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm sm:text-base font-bold text-slate-900">
                {viewMeta?.title || resourceTitle}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span className="font-semibold text-brand">
                  Auto-opened at Slide / Page {targetPage}
                </span>
                {viewMeta?.expiresInSeconds && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                    <Clock size={10} />
                    <span>Presigned URL • {Math.round(viewMeta.expiresInSeconds / 60)}m TTL</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {viewMeta?.viewUrl && (
              <a
                href={viewMeta.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <ExternalLink size={13} />
                <span>Open Tab</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document viewer"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X size={14} />
              <span>Close</span>
            </button>
          </div>
        </header>

        {/* Split-Pane Body: Citation Context (Left) + PDF Viewer (Right) */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row overflow-hidden">
          {/* Left Context Sidebar */}
          <aside className="w-full lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/80 p-4 overflow-y-auto space-y-4">
            <div className="rounded-xl border border-indigo-200 bg-white p-3.5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                  <BookOpen size={13} />
                  <span>Cited Source</span>
                </span>
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 border border-indigo-200">
                  Page {targetPage}
                </span>
              </div>

              <p className="text-xs font-semibold text-slate-800">{resourceTitle}</p>

              {citation.snippet ? (
                <blockquote className="rounded-lg border-l-2 border-amber-400 bg-amber-50/70 p-2.5 text-xs leading-relaxed text-slate-700">
                  “{citation.snippet}”
                </blockquote>
              ) : (
                <p className="text-xs text-slate-500">
                  Navigated directly to Slide/Page {targetPage} for source verification.
                </p>
              )}

              <button
                type="button"
                onClick={() => setJumpSeed((s) => s + 1)}
                className="w-full rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-hover whitespace-nowrap shrink-0 cursor-pointer"
              >
                Jump to Cited Page {targetPage}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-[11px] text-slate-600 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <ShieldCheck size={14} className="text-emerald-600" />
                <span>Verified Course Grounding</span>
              </div>
              <p className="leading-relaxed">
                This document is streamed via a time-limited presigned URL that automatically expires after 15 minutes to prevent unauthorized hotlinking.
              </p>
            </div>
          </aside>

          {/* Right PDF Viewer Pane */}
          <section className="min-h-0 flex-1 p-3 sm:p-4 overflow-hidden">
            {loadingUrl ? (
              <div className="flex h-full items-center justify-center gap-2 text-xs font-medium text-slate-500">
                <LoaderCircle size={18} className="animate-spin text-brand" />
                <span>Generating secure 15-minute document stream...</span>
              </div>
            ) : error ? (
              <div className="flex h-full items-center justify-center p-6">
                <div className="max-w-md rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
                  <p className="font-bold">Unable to Open Document</p>
                  <p className="mt-1">{error}</p>
                </div>
              </div>
            ) : (
              <PdfViewer
                key={`${resourceId}-${targetPage}-${jumpSeed}`}
                fileUrl={viewMeta?.viewUrl}
                targetPage={targetPage}
                citationSnippet={citation?.snippet || ''}
                boundingBox={citation?.boundingBox || null}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
