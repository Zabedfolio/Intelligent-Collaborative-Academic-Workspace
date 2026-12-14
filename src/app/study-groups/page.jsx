'use client';

import { useCallback, useEffect, useState } from 'react';
import { LoaderCircle, Sparkles, UserCheck, UserX, Users } from 'lucide-react';
import { useAcademicScope } from '../../hooks/useAcademicScope';
import GroupMatchScoreCard from '../../components/groups/GroupMatchScoreCard';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

export default function StudyGroupsPage() {
  const { scope, activeCourse } = useAcademicScope({ enabled: true });
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forming, setForming] = useState(false);
  const [matchingOptIn, setMatchingOptIn] = useState(true);
  const [togglingOptIn, setTogglingOptIn] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = scope?.courseId ? `?courseId=${encodeURIComponent(scope.courseId)}` : '';
      const response = await fetch(`${API_BASE_URL}/groups${qs}`, {
        headers: { Accept: 'application/json' },
        credentials: 'include'
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error || 'Failed to load study groups');
      }
      const data = await response.json();
      setGroups(Array.isArray(data.groups) ? data.groups : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [scope?.courseId]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  async function handleToggleOptIn() {
    setTogglingOptIn(true);
    setError('');
    setNotice('');
    try {
      const nextValue = !matchingOptIn;
      const response = await fetch(`${API_BASE_URL}/users/matching/opt-in`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ matchingOptIn: nextValue })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Failed to update preference');
      setMatchingOptIn(data.matchingOptIn);
      setNotice(
        data.matchingOptIn
          ? 'You are opted in for automated study group matching.'
          : 'You have opted out of automated study group matching.'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setTogglingOptIn(false);
    }
  }

  async function handleFormGroups() {
    if (!scope?.courseId) {
      setError('Select a course in the Study Scope bar above first.');
      return;
    }
    setForming(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`${API_BASE_URL}/groups/form`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ courseId: scope.courseId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Failed to run group optimizer');
      setNotice(`Formed ${data.count} balanced study group(s) and notified members.`);
      await fetchGroups();
    } catch (err) {
      setError(err.message);
    } finally {
      setForming(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-12 pt-36">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Peer Study Groups</h1>
            <p className="text-xs text-slate-500">
              Matched by weekly availability and complementary topic strengths for{' '}
              <span className="font-semibold text-slate-700">
                {activeCourse?.title || scope?.courseName || 'your course'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={togglingOptIn}
            onClick={handleToggleOptIn}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              matchingOptIn
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {matchingOptIn ? <UserCheck size={15} /> : <UserX size={15} />}
            <span>{matchingOptIn ? 'Matching: Opted In' : 'Matching: Opted Out'}</span>
          </button>

          <button
            type="button"
            disabled={forming}
            onClick={handleFormGroups}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:opacity-50"
          >
            {forming ? <LoaderCircle size={15} className="animate-spin" /> : <Sparkles size={15} />}
            <span>{forming ? 'Optimizing Groups...' : 'Run Group Matcher'}</span>
          </button>
        </div>
      </div>

      {notice && (
        <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <LoaderCircle size={24} className="animate-spin text-brand" />
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Users size={28} className="mx-auto mb-3 text-slate-400" />
          <h2 className="text-base font-semibold text-slate-800">No active study group yet</h2>
          <p className="mt-1 text-xs text-slate-500">
            Stay opted in and click “Run Group Matcher” to form balanced 3–5 peer study squads.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <section
              key={group._id}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{group.name}</h2>
                  <p className="text-xs text-slate-500">
                    {(group.memberUserIds || []).length} members · Status:{' '}
                    <span className="font-semibold capitalize text-emerald-700">
                      {group.status}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(group.memberUserIds || []).map((member, idx) => {
                  const name = member?.name || `Student ${idx + 1}`;
                  const email = member?.email || '';
                  const initials = name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <div
                      key={member?._id || idx}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">{name}</p>
                        {email && <p className="truncate text-[11px] text-slate-500">{email}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <GroupMatchScoreCard group={group} />
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
