'use client';

import { useEffect, useState } from 'react';
import { LoaderCircle, X } from 'lucide-react';

const EXAM_TYPES = [
  { value: 'midterm', label: 'Midterm' },
  { value: 'final', label: 'Final' },
  { value: 'general', label: 'General' }
];
const RESOURCE_CATEGORIES = ['Lecture Slide', 'Handout', 'Past Exam', 'Syllabus'];

export default function ResourceMetadataModal({ file, onClose, onSubmit, submitting = false }) {
  const [title, setTitle] = useState(file.name.replace(/\.[^.]+$/, ''));
  const [topic, setTopic] = useState('');
  const [examType, setExamType] = useState('general');
  const [category, setCategory] = useState('Lecture Slide');
  const [error, setError] = useState('');

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !submitting) onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, submitting]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim() || !topic.trim()) {
      setError('Enter a title and topic to organize this resource.');
      return;
    }

    setError('');
    onSubmit({ title: title.trim(), topic: topic.trim(), examType, category });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="resource-metadata-title"
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 id="resource-metadata-title" className="text-xl font-semibold text-white">Organize your resource</h2>
            <p className="mt-1 max-w-sm truncate text-sm text-slate-400" title={file.name}>{file.name}</p>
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
          <label className="block text-sm font-medium text-slate-200">
            Resource title
            <input
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={160}
              required
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
              placeholder="e.g. Introduction to Algorithms"
            />
          </label>

          <label className="block text-sm font-medium text-slate-200">
            Topic / unit
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              maxLength={120}
              required
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
              placeholder="e.g. Unit 3 · Data Structures"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-200">
              Exam type
              <select
                value={examType}
                onChange={(event) => setExamType(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
              >
                {EXAM_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-200">
              Category
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
              >
                {RESOURCE_CATEGORIES.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>

          {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-wait disabled:opacity-70"
            >
              {submitting && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
              {submitting ? 'Uploading…' : 'Upload resource'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
