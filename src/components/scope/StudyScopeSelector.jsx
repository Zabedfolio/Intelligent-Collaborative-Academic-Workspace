'use client';

import { Compass, LoaderCircle } from 'lucide-react';
import { useAcademicScope } from '../../hooks/useAcademicScope';
import ScopeDropdownHierarchy from './ScopeDropdownHierarchy';
import ContextLastUpdatedIndicator from './ContextLastUpdatedIndicator';

export default function StudyScopeSelector({ enabled = true }) {
  const {
    departments,
    semesters,
    courses,
    scope,
    contextLastUpdated,
    cumulativeFinalScope,
    loading,
    saving,
    selectDepartment,
    selectSemester,
    selectCourse,
    selectExamType
  } = useAcademicScope({ enabled });

  if (!enabled) return null;

  return (
    <div className="max-w-7xl mx-auto mt-1.5 rounded-2xl border border-slate-200/80 bg-white/95 px-3.5 py-2 shadow-sm backdrop-blur-md pointer-events-auto">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <Compass size={14} className="text-brand" />
            <span>Study Scope</span>
            {saving && <LoaderCircle size={12} className="animate-spin text-brand" />}
          </div>

          <ScopeDropdownHierarchy
            departments={departments}
            semesters={semesters}
            courses={courses}
            scope={scope}
            loading={loading}
            onSelectDepartment={selectDepartment}
            onSelectSemester={selectSemester}
            onSelectCourse={selectCourse}
            onSelectExamType={selectExamType}
          />
        </div>

        <ContextLastUpdatedIndicator
          contextLastUpdated={contextLastUpdated}
          cumulativeFinalScope={cumulativeFinalScope}
          examType={scope?.examType}
        />
      </div>
    </div>
  );
}
