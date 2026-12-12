'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Clock, LoaderCircle, Save } from 'lucide-react';
import QuestionCard from './QuestionCard';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

function formatCountdown(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function ExamRunner({ exam, onExit }) {
  const questions = exam?.questions || [];
  const draftKey = `icaw_exam_draft_${exam?._id}`;
  const isTimed = exam?.mode === 'exam' && (exam?.durationMinutes || 0) > 0;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = window.localStorage.getItem(draftKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [secondsLeft, setSecondsLeft] = useState(
    isTimed ? (exam.durationMinutes || 45) * 60 : 0
  );
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const autoSubmittedRef = useRef(false);

  // Autosave answers to localStorage
  useEffect(() => {
    if (typeof window === 'undefined' || !exam?._id) return;
    try {
      window.localStorage.setItem(draftKey, JSON.stringify(answers));
    } catch {
      // Ignore quota errors
    }
  }, [answers, draftKey, exam?._id]);

  const handleSubmit = useCallback(async () => {
    if (submitting || result || !exam?._id) return;
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch(
        `${API_BASE_URL}/exams/${encodeURIComponent(exam._id)}/submit-objective`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ answers })
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to submit exam');
      }
      setResult(data);
    } catch (err) {
      setError(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  }, [answers, exam?._id, result, submitting]);

  // Countdown timer with automatic auto-submit at 00:00
  useEffect(() => {
    if (!isTimed || result) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            handleSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [handleSubmit, isTimed, result]);

  const currentQuestion = questions[currentIndex];
  const breakdownMap = new Map(
    (result?.breakdown || []).map((item) => [item.questionId, item])
  );

  function handleAnswerChange(questionId, value) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  return (
    <div className="space-y-5">
      {/* Top Runner Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={14} />
            <span>Back to Modes</span>
          </button>
          <div>
            <h2 className="text-base font-bold text-slate-900">{exam?.title}</h2>
            <p className="text-xs text-slate-500">
              Question {currentIndex + 1} of {questions.length} · Autosaved locally
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isTimed && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold ${
                secondsLeft <= 60
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-indigo-200 bg-indigo-50 text-indigo-700'
              }`}
            >
              <Clock size={14} />
              <span>{formatCountdown(secondsLeft)}</span>
            </span>
          )}

          {!result && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:opacity-50"
            >
              {submitting ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />}
              <span>{submitting ? 'Grading...' : 'Submit Objective Answers'}</span>
            </button>
          )}
        </div>
      </div>

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-900">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={20} className="text-emerald-600" />
            <div>
              <p className="text-sm font-bold">
                Objective Score: {result.correctCount} / {result.totalObjective} ({result.scorePercent}%)
              </p>
              <p className="text-xs text-emerald-700">
                Review explanations and syllabus citations on each question below.
              </p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
        {/* Active Question */}
        <div className="space-y-4">
          <QuestionCard
            question={currentQuestion}
            index={currentIndex}
            mode={exam?.mode}
            answer={answers[currentQuestion?.questionId]}
            onAnswerChange={handleAnswerChange}
            submissionResult={breakdownMap.get(currentQuestion?.questionId)}
            disabled={Boolean(result)}
          />

          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={currentIndex >= questions.length - 1}
              onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* Question Navigation Grid */}
        <aside className="h-fit rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Question Navigator
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const answered =
                answers[q.questionId] !== undefined && answers[q.questionId] !== '';
              const isCurrent = idx === currentIndex;
              const graded = breakdownMap.get(q.questionId);

              let btnClass = 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100';
              if (graded) {
                btnClass = graded.isCorrect
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-rose-300 bg-rose-50 text-rose-700';
              } else if (isCurrent) {
                btnClass = 'border-brand bg-brand text-white';
              } else if (answered) {
                btnClass = 'border-indigo-200 bg-indigo-50 text-indigo-700';
              }

              return (
                <button
                  key={q.questionId}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-9 rounded-lg border text-xs font-bold transition ${btnClass}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
