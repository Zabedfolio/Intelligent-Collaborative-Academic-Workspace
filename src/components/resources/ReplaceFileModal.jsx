'use client';

import { useEffect, useState } from 'react';
import { FileUp, LoaderCircle, RefreshCw, X } from 'lucide-react';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || '/api/v1').replace(/\/+$/, '');
const ACCEPTED_EXTENSIONS = '.pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp';

export default function ReplaceFileModal({
  resource,
  onClose,
  onSuccess,
  onSubmit
}) {
  const [file, setFile] = useState(null);
  const [changelog, setChangelog] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const resourceId = resource?._id || resource?.id;
  const currentVersion = resource?.version || 1;

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !submitting) onClose?.();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, submitting]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!file) {
      setError('Select a replacement file to upload.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      if (typeof onSubmit === 'function') {
        await onSubmit({ resourceId, file, changelog: changelog.trim() });
        onClose?.();
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      if (changelog.trim()) {
        formData.append('changelog', changelog.trim());
      }

      const response = await fetch(
        `${API_BASE_URL}/resources/${encodeURIComponent(resourceId)}/replace`,
        {
          method: 'PUT',
          credentials: 'include',
          body: formData
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || data?.message || 'Failed to replace resource file');
      }

      onSuccess?.(data.resource);
      onClose?.();
    } catch (err) {
      setError(err.message || 'An unexpected error occurred while replacing the file.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose?.();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="replace-file-modal-title"
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <RefreshCw size={18} className="text-indigo-400" />
              <h2 id="replace-file-modal-title" className="text-xl font-semibold text-white">
                Replace Resource File
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-400">
              {resource?.title || resource?.fileName} ·{' '}
              <span className="font-medium text-indigo-300">
                v{currentVersion} → v{currentVersion + 1}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-200">New version file</span>
            <div className="mt-2 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/70 px-4 py-6 text-center transition hover:border-indigo-400/60">
              <FileUp size={24} className="mb-2 text-indigo-400" />
              <input
                type="file"
                accept={ACCEPTED_EXTENSIONS}
                disabled={submitting}
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                className="block w-full cursor-pointer text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-500/20 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-indigo-300 hover:file:bg-indigo-500/30"
              />
              {file && (
                <p className="mt-2 text-xs text-emerald-300">
                  Selected: {file.name} ({Math.max(1, Math.round(file.size / 1024))} KB)
                </p>
              )}
            </div>
          </label>

          <label className="block text-sm font-medium text-slate-200">
            Changelog note
            <textarea
              rows={3}
              maxLength={500}
              disabled={submitting}
              value={changelog}
              onChange={(event) => setChangelog(event.target.value)}
              placeholder="e.g. Updated Week 5 slides with corrected exam syllabus and examples"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
            />
          </label>

          <p className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
            Zero-downtime sync: v{currentVersion} remains searchable by students until v
            {currentVersion + 1} finishes indexing.
          </p>

          {error && (
            <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !file}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && <LoaderCircle size={16} className="animate-spin" />}
              <span>{submitting ? 'Uploading...' : `Upload v${currentVersion + 1}`}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
