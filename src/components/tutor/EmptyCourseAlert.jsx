'use client';

import { FolderOpen } from 'lucide-react';

export default function EmptyCourseAlert({ courseName = 'this course' }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-sm text-amber-900"
    >
      <div className="rounded-xl bg-amber-100 p-2 text-amber-700">
        <FolderOpen size={18} />
      </div>
      <div>
        <h3 className="font-semibold text-amber-950">No approved course materials yet</h3>
        <p className="mt-1 text-xs leading-relaxed text-amber-800">
          Your teacher has not uploaded or approved study resources for{' '}
          <span className="font-semibold">{courseName}</span> yet. Once lecture slides or notes are
          indexed, the AI Tutor will answer strictly from those materials with page-level citations.
        </p>
      </div>
    </div>
  );
}
