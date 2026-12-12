'use client';

import { ChevronRight } from 'lucide-react';

export default function ScopeDropdownHierarchy({
  departments = [],
  semesters = [],
  courses = [],
  scope,
  onSelectDepartment,
  onSelectSemester,
  onSelectCourse,
  onSelectExamType,
  loading = false
}) {
  const selectClass =
    'h-8 max-w-[170px] truncate rounded-lg border border-slate-200 bg-slate-50/90 px-2.5 text-xs font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15 disabled:opacity-50';

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {/* Step 1: Department */}
      <select
        aria-label="Select Department"
        disabled={loading || departments.length === 0}
        value={scope?.departmentId || ''}
        onChange={(e) => onSelectDepartment?.(e.target.value)}
        className={selectClass}
      >
        {departments.length === 0 ? (
          <option value="">{scope?.departmentName || 'Department'}</option>
        ) : (
          departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.code ? `${dept.code} · ${dept.name}` : dept.name}
            </option>
          ))
        )}
      </select>

      <ChevronRight size={13} className="shrink-0 text-slate-400" />

      {/* Step 2: Semester */}
      <select
        aria-label="Select Semester"
        disabled={loading || semesters.length === 0}
        value={scope?.semesterId || ''}
        onChange={(e) => onSelectSemester?.(e.target.value)}
        className={selectClass}
      >
        {semesters.length === 0 ? (
          <option value="">{scope?.semesterName || 'Semester'}</option>
        ) : (
          semesters.map((sem) => (
            <option key={sem.id} value={sem.id}>
              {sem.name}
            </option>
          ))
        )}
      </select>

      <ChevronRight size={13} className="shrink-0 text-slate-400" />

      {/* Step 3: Course */}
      <select
        aria-label="Select Course"
        disabled={loading || courses.length === 0}
        value={scope?.courseId || ''}
        onChange={(e) => onSelectCourse?.(e.target.value)}
        className={selectClass}
      >
        {courses.length === 0 ? (
          <option value="">{scope?.courseName || 'Course'}</option>
        ) : (
          courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.courseCode} · {course.title}
            </option>
          ))
        )}
      </select>

      <ChevronRight size={13} className="shrink-0 text-slate-400" />

      {/* Step 4: Exam Target (Midterm vs Final) */}
      <div
        role="group"
        aria-label="Exam Target"
        className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5"
      >
        <button
          type="button"
          onClick={() => onSelectExamType?.('midterm')}
          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
            (scope?.examType || 'midterm') === 'midterm'
              ? 'bg-white text-brand shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Midterm
        </button>
        <button
          type="button"
          onClick={() => onSelectExamType?.('final')}
          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
            scope?.examType === 'final'
              ? 'bg-white text-brand shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Final
        </button>
      </div>
    </div>
  );
}
