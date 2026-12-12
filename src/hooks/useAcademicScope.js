'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');
const BACKEND_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000').replace(/\/+$/, '');
const STORAGE_KEY = 'icaw_active_study_scope';

function readStoredScope() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredScope(scope) {
  if (typeof window === 'undefined' || !scope) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scope));
  } catch {
    // Ignore storage quota errors
  }
}

export function useAcademicScope({ enabled = true } = {}) {
  const [departments, setDepartments] = useState([]);
  const [scope, setScope] = useState(() => readStoredScope() || {
    departmentId: '',
    departmentName: '',
    semesterId: '',
    semesterName: '',
    courseId: '',
    courseName: '',
    examType: 'midterm'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const persistScope = useCallback(async (nextScope) => {
    setScope(nextScope);
    writeStoredScope(nextScope);

    setSaving(true);
    try {
      await fetch(`${API_BASE_URL}/users/scope/save-last`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'include',
        body: JSON.stringify(nextScope)
      });
    } catch {
      // LocalStorage already persisted; silent fallback when offline
    } finally {
      setSaving(false);
    }
  }, []);

  const fetchOptions = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/users/scope/options`, {
        headers: { Accept: 'application/json' },
        credentials: 'include'
      });

      if (!response.ok) {
        setLoading(false);
        return;
      }

      const data = await response.json();
      const tree = Array.isArray(data.departments) ? data.departments : [];
      setDepartments(tree);

      const stored = readStoredScope();
      const restored = data.lastScope?.courseId ? data.lastScope : stored;

      if (restored?.departmentId || tree.length > 0) {
        const matchedDept =
          tree.find((d) => d.id === restored?.departmentId) || tree[0] || null;
        const matchedSem =
          matchedDept?.semesters?.find((s) => s.id === restored?.semesterId) ||
          matchedDept?.semesters?.[0] ||
          null;
        const matchedCourse =
          matchedSem?.courses?.find((c) => c.id === restored?.courseId) ||
          matchedSem?.courses?.[0] ||
          null;

        const hydrated = {
          departmentId: matchedDept?.id || restored?.departmentId || '',
          departmentName: matchedDept?.name || restored?.departmentName || '',
          semesterId: matchedSem?.id || restored?.semesterId || '',
          semesterName: matchedSem?.name || restored?.semesterName || '',
          courseId: matchedCourse?.id || restored?.courseId || '',
          courseName: matchedCourse
            ? `${matchedCourse.courseCode} · ${matchedCourse.title}`
            : restored?.courseName || '',
          examType: restored?.examType === 'final' ? 'final' : 'midterm'
        };

        setScope(hydrated);
        writeStoredScope(hydrated);
      }
    } catch {
      // Keep localStorage scope on network error
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  // Real-time refresh when teacher updates course resources
  useEffect(() => {
    if (!enabled || !scope.courseId) return;

    const socket = io(BACKEND_URL, {
      transports: ['websocket', 'polling'],
      withCredentials: true
    });

    socket.on('course:contextUpdated', (payload) => {
      if (!payload || String(payload.courseId) !== String(scope.courseId)) return;
      setDepartments((prev) =>
        prev.map((dept) => ({
          ...dept,
          semesters: dept.semesters.map((sem) => ({
            ...sem,
            courses: sem.courses.map((course) =>
              String(course.id) === String(payload.courseId)
                ? { ...course, contextLastUpdated: payload.contextLastUpdated }
                : course
            )
          }))
        }))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [enabled, scope.courseId]);

  const activeDepartment = useMemo(
    () => departments.find((d) => d.id === scope.departmentId) || departments[0] || null,
    [departments, scope.departmentId]
  );

  const semesters = useMemo(
    () => activeDepartment?.semesters || [],
    [activeDepartment]
  );

  const activeSemester = useMemo(
    () => semesters.find((s) => s.id === scope.semesterId) || semesters[0] || null,
    [semesters, scope.semesterId]
  );

  const courses = useMemo(
    () => activeSemester?.courses || [],
    [activeSemester]
  );

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === scope.courseId) || courses[0] || null,
    [courses, scope.courseId]
  );

  const selectDepartment = useCallback(
    (departmentId) => {
      const dept = departments.find((d) => d.id === departmentId);
      if (!dept) return;
      const sem = dept.semesters?.[0] || null;
      const course = sem?.courses?.[0] || null;
      persistScope({
        departmentId: dept.id,
        departmentName: dept.name,
        semesterId: sem?.id || '',
        semesterName: sem?.name || '',
        courseId: course?.id || '',
        courseName: course ? `${course.courseCode} · ${course.title}` : '',
        examType: scope.examType || 'midterm'
      });
    },
    [departments, persistScope, scope.examType]
  );

  const selectSemester = useCallback(
    (semesterId) => {
      const sem = semesters.find((s) => s.id === semesterId);
      if (!sem) return;
      const course = sem.courses?.[0] || null;
      persistScope({
        ...scope,
        semesterId: sem.id,
        semesterName: sem.name,
        courseId: course?.id || '',
        courseName: course ? `${course.courseCode} · ${course.title}` : ''
      });
    },
    [persistScope, scope, semesters]
  );

  const selectCourse = useCallback(
    (courseId) => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return;
      persistScope({
        ...scope,
        courseId: course.id,
        courseName: `${course.courseCode} · ${course.title}`
      });
    },
    [courses, persistScope, scope]
  );

  const selectExamType = useCallback(
    (examType) => {
      const normalized = examType === 'final' ? 'final' : 'midterm';
      persistScope({
        ...scope,
        examType: normalized
      });
    },
    [persistScope, scope]
  );

  return {
    departments,
    semesters,
    courses,
    scope,
    activeDepartment,
    activeSemester,
    activeCourse,
    contextLastUpdated: activeCourse?.contextLastUpdated || null,
    cumulativeFinalScope: activeCourse?.aiConfig?.cumulativeFinalScope ?? false,
    loading,
    saving,
    selectDepartment,
    selectSemester,
    selectCourse,
    selectExamType,
    refreshOptions: fetchOptions
  };
}
