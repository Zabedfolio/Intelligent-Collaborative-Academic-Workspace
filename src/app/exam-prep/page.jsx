'use client';

import { useState } from 'react';
import {
  BookOpen,
  BrainCircuit,
  Clock,
  GraduationCap,
  Layers,
  LoaderCircle,
  Play,
  Zap
} from 'lucide-react';
import { useAcademicScope } from '../../hooks/useAcademicScope';
import ExamRunner from '../../components/exam/ExamRunner';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

const STUDY_MODES = [
  {
    id: 'learn',
    title: 'Learn Mode',
    subtitle: 'Interactive concept breakdowns',
    description:
      'Explore key syllabus concepts with visual breakdown cards and grounded Q&A checks.',
    Icon: BookOpen,
    accent: 'text-sky-600 bg-sky-50 border-sky-200'
  },
  {
    id: 'practice',
    title: 'Practice Mode',
    subtitle: 'Untimed by topic',
    description:
      'Practice MCQs, short answers, and scenarios with immediate answer & citation reveals.',
    Icon: Layers,
    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200'
  },
  {
    id: 'exam',
    title: 'Exam Mode',
    subtitle: 'Timed mock simulation',
    description:
      'Full-length timed mock exam with question grid, autosave, and auto-submit at 00:00.',
    Icon: Clock,
    accent: 'text-rose-600 bg-rose-50 border-rose-200'
  },
  {
    id: 'revision',
    title: 'Revision Mode',
    subtitle: 'Rapid-fire weak topics',
    description:
      'Quick flashcards and targeted quizzes focused strictly on your weak syllabus topics.',
    Icon: Zap,
    accent: 'text-amber-600 bg-amber-50 border-amber-200'
  }
];

export default function ExamPrepPage() {
  const { scope, activeCourse } = useAcademicScope({ enabled: true });
  const [topicFilter, setTopicFilter] = useState('');
  const [weakTopicsInput, setWeakTopicsInput] = useState('');
  const [generatingMode, setGeneratingMode] = useState('');
  const [activeExam, setActiveExam] = useState(null);
  const [error, setError] = useState('');

  async function handleStartMode(modeId) {
    if (!scope?.courseId) {
      setError('Select a course in the Study Scope bar above before starting.');
      return;
    }

    setError('');
    setGeneratingMode(modeId);

    try {
      const weakTopics = weakTopicsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const response = await fetch(`${API_BASE_URL}/exams/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          courseId: scope.courseId,
          mode: modeId,
          examType: scope.examType === 'final' ? 'final' : 'midterm',
          topic: modeId === 'practice' && topicFilter.trim() ? topicFilter.trim() : undefined,
          weakTopics: modeId === 'revision' && weakTopics.length > 0 ? weakTopics : undefined
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to generate study session');
      }

      setActiveExam(data.exam);
    } catch (err) {
      setError(err.message || 'Could not generate exam session.');
    } finally {
      setGeneratingMode('');
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 pb-12 pt-36">
      {activeExam ? (
        <ExamRunner exam={activeExam} onExit={() => setActiveExam(null)} />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <GraduationCap size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Exam Preparation Hub</h1>
                <p className="text-xs text-slate-500">
                  Active Scope:{' '}
                  <span className="font-semibold text-slate-700">
                    {activeCourse?.title || scope?.courseName || 'Select a course'}
                  </span>{' '}
                  · {(scope?.examType || 'midterm').toUpperCase()}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                placeholder="Optional topic filter (Practice)"
                className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none focus:border-brand focus:bg-white"
              />
              <input
                type="text"
                value={weakTopicsInput}
                onChange={(e) => setWeakTopicsInput(e.target.value)}
                placeholder="Weak topics, comma-separated (Revision)"
                className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none focus:border-brand focus:bg-white"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            {STUDY_MODES.map(({ id, title, subtitle, description, Icon, accent }) => {
              const isBusy = generatingMode === id;
              return (
                <section
                  key={id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs transition hover:border-brand/40 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className={`inline-flex rounded-xl border p-2.5 ${accent}`}>
                        <Icon size={20} />
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        <BrainCircuit size={12} />
                        <span>{subtitle}</span>
                      </span>
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-slate-900">{title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{description}</p>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      disabled={Boolean(generatingMode)}
                      onClick={() => handleStartMode(id)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isBusy ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Play size={16} />
                      )}
                      <span>{isBusy ? 'Generating from syllabus...' : `Start ${title}`}</span>
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}
