'use client';

import { useState } from 'react';
import { BookOpen, CheckCircle2, Eye, HelpCircle, XCircle } from 'lucide-react';

export default function QuestionCard({
  question,
  index = 0,
  mode = 'practice',
  answer,
  onAnswerChange,
  submissionResult,
  disabled = false
}) {
  const [revealed, setRevealed] = useState(false);

  if (!question) return null;

  const isObjective = question.type === 'mcq' || question.type === 'tf';
  const options =
    question.type === 'tf' && (!question.options || question.options.length === 0)
      ? ['True', 'False']
      : question.options || [];

  const canRevealImmediately = mode !== 'exam' || Boolean(submissionResult);
  const showFeedback = Boolean(submissionResult) || (canRevealImmediately && revealed);

  const typeLabelMap = {
    mcq: 'Multiple Choice',
    tf: 'True / False',
    short: 'Short Answer',
    broad: 'Broad Essay',
    scenario: 'Scenario'
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand">
            Q{index + 1}
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {typeLabelMap[question.type] || 'Question'}
          </span>
          {question.topic && (
            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
              {question.topic}
            </span>
          )}
        </div>

        <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-500">
          {question.difficulty || 'medium'}
        </span>
      </div>

      <h3 className="text-base font-semibold leading-relaxed text-slate-900">
        {question.questionText}
      </h3>

      {isObjective ? (
        <div className="mt-4 space-y-2.5">
          {options.map((option, optIdx) => {
            const isSelected = Number(answer) === optIdx && answer !== undefined && answer !== '';
            const isCorrectOpt = optIdx === question.correctOptionIndex;

            let optionStyle =
              'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-brand/50 hover:bg-brand-50/30';
            if (showFeedback) {
              if (isCorrectOpt) {
                optionStyle = 'border-emerald-300 bg-emerald-50 text-emerald-900';
              } else if (isSelected && !isCorrectOpt) {
                optionStyle = 'border-rose-300 bg-rose-50 text-rose-900';
              }
            } else if (isSelected) {
              optionStyle = 'border-brand bg-brand/5 text-brand';
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={disabled}
                onClick={() => onAnswerChange?.(question.questionId, optIdx)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition disabled:cursor-not-allowed ${optionStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span>{option}</span>
                </div>
                {showFeedback && isCorrectOpt && (
                  <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
                )}
                {showFeedback && isSelected && !isCorrectOpt && (
                  <XCircle size={18} className="shrink-0 text-rose-600" />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-4">
          <textarea
            rows={question.type === 'broad' ? 6 : 3}
            disabled={disabled}
            value={answer || ''}
            onChange={(e) => onAnswerChange?.(question.questionId, e.target.value)}
            placeholder={
              question.type === 'broad'
                ? 'Write a structured essay response...'
                : 'Write a concise answer...'
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
          />
          {question.rubricCriteria?.length > 0 && showFeedback && (
            <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-indigo-900">
              <p className="font-semibold">Grading Rubric Criteria:</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {question.rubricCriteria.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {canRevealImmediately && !submissionResult && (
        <div className="mt-4 flex items-center justify-end">
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <Eye size={14} />
            <span>{revealed ? 'Hide Explanation' : 'Show Explanation & Citations'}</span>
          </button>
        </div>
      )}

      {showFeedback && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
            <HelpCircle size={14} className="text-brand" />
            <span>Syllabus Explanation</span>
          </div>
          <p className="mt-1.5 leading-relaxed">
            {question.explanation || 'Grounded in approved course materials.'}
          </p>

          {question.citations?.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Citations:
              </span>
              {question.citations.map((cit, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700"
                >
                  <BookOpen size={11} />
                  <span>
                    {cit.resourceTitle || 'Course Material'} · Page {cit.pageNo || 1}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
