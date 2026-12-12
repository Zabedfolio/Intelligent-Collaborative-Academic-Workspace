'use client';

import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  PanelLeft,
  Search,
  ZoomIn,
  ZoomOut,
  AlertCircle
} from 'lucide-react';
import CitationHighlighter from './CitationHighlighter';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

export default function PdfViewer({
  fileUrl,
  targetPage = 1,
  citationSnippet = '',
  boundingBox = null
}) {
  const [numPages, setNumPages] = useState(null);
  const [currentPage, setCurrentPage] = useState(Math.max(1, Number(targetPage) || 1));
  const [pageInput, setPageInput] = useState(String(Math.max(1, Number(targetPage) || 1)));
  const [scale, setScale] = useState(1.1);
  const [showThumbnails, setShowThumbnails] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [searchMatches, setSearchMatches] = useState([]);
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);
  const [searching, setSearching] = useState(false);
  const [pdfDocProxy, setPdfDocProxy] = useState(null);
  const [loadError, setLoadError] = useState('');

  const pageContainerRef = useRef(null);
  const thumbRefs = useRef({});

  // Sync directly to targetPage when citation changes (FR-25)
  useEffect(() => {
    const nextTarget = Math.max(1, Number(targetPage) || 1);
    setCurrentPage(nextTarget);
    setPageInput(String(nextTarget));
  }, [targetPage, fileUrl]);

  // Auto-scroll thumbnail & main page container into view when page changes
  useEffect(() => {
    setPageInput(String(currentPage));
    if (pageContainerRef.current) {
      pageContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    const thumbEl = thumbRefs.current[currentPage];
    if (thumbEl && typeof thumbEl.scrollIntoView === 'function') {
      thumbEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [currentPage]);

  function handleDocumentLoadSuccess(pdf) {
    setPdfDocProxy(pdf);
    setNumPages(pdf.numPages);
    setLoadError('');
    const clampedTarget = Math.min(Math.max(1, Number(targetPage) || 1), pdf.numPages);
    setCurrentPage(clampedTarget);
    setPageInput(String(clampedTarget));
  }

  function goToPage(page) {
    if (!numPages) return;
    const clamped = Math.min(Math.max(1, Number(page) || 1), numPages);
    setCurrentPage(clamped);
  }

  function handlePageInputSubmit(e) {
    e.preventDefault();
    goToPage(pageInput);
  }

  async function handleSearch(e) {
    e.preventDefault();
    const query = searchText.trim().toLowerCase();
    if (!query || !pdfDocProxy) {
      setSearchMatches([]);
      setActiveMatchIdx(0);
      return;
    }

    setSearching(true);
    try {
      const matchedPages = [];
      for (let p = 1; p <= pdfDocProxy.numPages; p += 1) {
        const page = await pdfDocProxy.getPage(p);
        const textContent = await page.getTextContent();
        const combined = textContent.items.map((item) => item.str).join(' ').toLowerCase();
        if (combined.includes(query)) {
          matchedPages.push(p);
        }
      }
      setSearchMatches(matchedPages);
      setActiveMatchIdx(0);
      if (matchedPages.length > 0) {
        goToPage(matchedPages[0]);
      }
    } finally {
      setSearching(false);
    }
  }

  function jumpToNextMatch() {
    if (searchMatches.length === 0) return;
    const nextIdx = (activeMatchIdx + 1) % searchMatches.length;
    setActiveMatchIdx(nextIdx);
    goToPage(searchMatches[nextIdx]);
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2">
        {/* Left: Thumbnail toggle & Page Navigation */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowThumbnails((prev) => !prev)}
            title="Toggle thumbnails"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
              showThumbnails
                ? 'border-brand/30 bg-brand-50 text-brand'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <PanelLeft size={14} />
            <span className="hidden sm:inline">Pages</span>
          </button>

          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous page"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft size={14} />
          </button>

          <form onSubmit={handlePageInputSubmit} className="flex items-center gap-1 text-xs text-slate-600">
            <input
              type="number"
              min={1}
              max={numPages || 1}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              aria-label="Page number"
              className="w-12 rounded-md border border-slate-200 px-1.5 py-1 text-center font-mono text-xs font-semibold text-slate-800 focus:border-brand focus:outline-none"
            />
            <span className="whitespace-nowrap font-medium text-slate-500">
              / {numPages || '—'}
            </span>
          </form>

          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={!numPages || currentPage >= numPages}
            aria-label="Next page"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Center: Text Search */}
        <form onSubmit={handleSearch} className="flex items-center gap-1.5">
          <div className="relative flex items-center">
            <Search size={13} className="pointer-events-none absolute left-2.5 text-slate-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search in document..."
              className="h-8 w-36 sm:w-44 rounded-lg border border-slate-200 bg-slate-50 pl-7 pr-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching || !searchText.trim()}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {searching ? '...' : 'Find'}
          </button>
          {searchMatches.length > 0 && (
            <button
              type="button"
              onClick={jumpToNextMatch}
              className="rounded-lg bg-amber-50 border border-amber-200 px-2 py-1 text-[11px] font-semibold text-amber-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeMatchIdx + 1}/{searchMatches.length} Next
            </button>
          )}
        </form>

        {/* Right: Zoom Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.6, Number((s - 0.15).toFixed(2))))}
            aria-label="Zoom out"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <ZoomOut size={14} />
          </button>
          <span className="min-w-11 text-center font-mono text-xs font-semibold text-slate-700">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.2, Number((s + 0.15).toFixed(2))))}
            aria-label="Zoom in"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <ZoomIn size={14} />
          </button>
        </div>
      </div>

      {/* Main Split: Thumbnail Sidebar + Document Canvas */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {fileUrl && (
          <Document
            file={fileUrl}
            onLoadSuccess={handleDocumentLoadSuccess}
            onLoadError={(err) => setLoadError(err?.message || 'Unable to load PDF document.')}
            loading={
              <div className="flex h-full w-full items-center justify-center gap-2 p-8 text-xs font-medium text-slate-500">
                <LoaderCircle size={16} className="animate-spin text-brand" />
                <span>Loading PDF document...</span>
              </div>
            }
            className="flex h-full w-full min-h-0 overflow-hidden"
          >
            {/* Thumbnail Sidebar */}
            {showThumbnails && numPages && (
              <aside className="hidden md:flex w-36 shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-slate-200 bg-slate-50 p-2.5">
                {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNo) => {
                  const isActive = pageNo === currentPage;
                  const isCited = pageNo === Number(targetPage);
                  return (
                    <button
                      key={`thumb-${pageNo}`}
                      ref={(el) => {
                        thumbRefs.current[pageNo] = el;
                      }}
                      type="button"
                      onClick={() => goToPage(pageNo)}
                      className={`group flex flex-col items-center rounded-lg border p-1.5 transition cursor-pointer ${
                        isActive
                          ? 'border-brand bg-brand-50 ring-2 ring-brand/20'
                          : isCited
                          ? 'border-amber-300 bg-amber-50/70'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="pointer-events-none overflow-hidden rounded border border-slate-100 bg-white">
                        <Page
                          pageNumber={pageNo}
                          width={96}
                          renderTextLayer={false}
                          renderAnnotationLayer={false}
                        />
                      </div>
                      <span
                        className={`mt-1 text-[10px] font-bold ${
                          isActive ? 'text-brand' : isCited ? 'text-amber-700' : 'text-slate-500'
                        }`}
                      >
                        Page {pageNo} {isCited ? '• Cited' : ''}
                      </span>
                    </button>
                  );
                })}
              </aside>
            )}

            {/* Main PDF Page Canvas */}
            <div
              ref={pageContainerRef}
              className="flex-1 overflow-auto bg-slate-200/70 p-4 sm:p-6 flex justify-center items-start"
            >
              {loadError ? (
                <div className="flex max-w-md items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold">PDF Load Error</p>
                    <p className="mt-0.5">{loadError}</p>
                  </div>
                </div>
              ) : (
                <div className="relative inline-block rounded-lg bg-white shadow-lg ring-1 ring-slate-300/70">
                  <Page
                    pageNumber={currentPage}
                    scale={scale}
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                  />
                  <CitationHighlighter
                    isTargetPage={currentPage === Number(targetPage)}
                    pageNo={currentPage}
                    snippet={citationSnippet}
                    boundingBox={boundingBox}
                  />
                </div>
              )}
            </div>
          </Document>
        )}
      </div>
    </div>
  );
}
