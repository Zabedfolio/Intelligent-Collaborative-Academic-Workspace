'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Bot, LoaderCircle, Send, Sparkles } from 'lucide-react';
import { useAcademicScope } from '../../hooks/useAcademicScope';
import ChatStreamMessage from '../../components/tutor/ChatStreamMessage';
import EmptyCourseAlert from '../../components/tutor/EmptyCourseAlert';
import QuotaProgressBar from '../../components/tutor/QuotaProgressBar';
import RateLimitAlert from '../../components/common/RateLimitAlert';

const IntegratedDocViewerModal = dynamic(
  () => import('../../components/viewer/IntegratedDocViewerModal'),
  { ssr: false }
);

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

export default function TutorPage() {
  const { scope, activeCourse } = useAcademicScope({ enabled: true });
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [emptyCourse, setEmptyCourse] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [error, setError] = useState('');
  const [selectedCitation, setSelectedCitation] = useState(null);
  const [quota, setQuota] = useState({ used: 0, limit: 100, remaining: 100, resetAt: null });
  const [rateLimitInfo, setRateLimitInfo] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    async function loadQuota() {
      try {
        const res = await fetch(`${API_BASE_URL}/users/quota-status`, { credentials: 'include' });
        const payload = await res.json();
        if (res.ok && payload?.data) {
          setQuota(payload.data);
        }
      } catch {
        // Keep default fallback quota display
      }
    }
    loadQuota();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  useEffect(() => {
    setEmptyCourse(false);
    setError('');
  }, [scope?.courseId, scope?.examType]);

  async function handleSend(event) {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || streaming) return;

    if (!scope?.courseId) {
      setError('Select a course in the Study Scope bar above before asking a question.');
      return;
    }

    setError('');
    setInput('');
    setStreaming(true);

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: trimmed };
    const assistantId = `a-${Date.now()}`;
    const assistantStub = {
      id: assistantId,
      role: 'assistant',
      content: '',
      citations: [],
      confidenceScore: undefined,
      groundingLevel: undefined
    };

    setMessages((prev) => [...prev, userMsg, assistantStub]);

    try {
      const response = await fetch(`${API_BASE_URL}/tutor/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        credentials: 'include',
        body: JSON.stringify({
          courseId: scope.courseId,
          examType: scope.examType || 'midterm',
          message: trimmed,
          sessionId: sessionId || undefined
        })
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}));
        if (response.status === 429) {
          setRateLimitInfo(errPayload);
          if (errPayload.quota) {
            setQuota((prev) => ({ ...prev, ...errPayload.quota, resetAt: errPayload.resetAt || prev.resetAt }));
          }
          setMessages((prev) => prev.filter((m) => m.id !== assistantId));
          return;
        }
        throw new Error(errPayload?.error || `Tutor request failed (${response.status})`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let currentEvent = 'message';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line) continue;

          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
            continue;
          }

          if (line.startsWith('data:')) {
            const payload = JSON.parse(line.slice(5).trim());

            if (currentEvent === 'meta') {
              if (payload.emptyCourse) setEmptyCourse(true);
              if (payload.quota) {
                setQuota((prev) => ({ ...prev, ...payload.quota }));
              }
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        citations: payload.citations || [],
                        confidenceScore: payload.confidenceScore,
                        groundingLevel: payload.groundingLevel,
                        cached: payload.cached
                      }
                    : m
                )
              );
            } else if (currentEvent === 'token') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: `${m.content}${payload.token || ''}` }
                    : m
                )
              );
            } else if (currentEvent === 'done') {
              if (payload.sessionId) setSessionId(payload.sessionId);
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        content: payload.content || m.content,
                        citations: payload.citations || m.citations,
                        confidenceScore: payload.confidenceScore ?? m.confidenceScore,
                        groundingLevel: payload.groundingLevel ?? m.groundingLevel
                      }
                    : m
                )
              );
            } else if (currentEvent === 'error') {
              throw new Error(payload.error || 'Streaming error');
            }
          }
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to reach AI Tutor.');
      setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content.length > 0));
    } finally {
      setStreaming(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 pb-6 pt-36">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">AI Academic Tutor</h1>
            <p className="text-xs text-slate-500">
              Grounded strictly in{' '}
              <span className="font-semibold text-slate-700">
                {activeCourse?.title || scope?.courseName || 'your selected course'}
              </span>{' '}
              ({(scope?.examType || 'midterm').toUpperCase()} scope)
            </p>
          </div>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
          Zero Personal AI Key Required
        </span>
      </div>

      {emptyCourse && (
        <div className="mb-4">
          <EmptyCourseAlert courseName={activeCourse?.title || scope?.courseName} />
        </div>
      )}

      <div className="mb-4 space-y-3">
        <QuotaProgressBar
          used={quota.used}
          limit={quota.limit}
          remaining={quota.remaining}
          resetAt={quota.resetAt}
        />
        <RateLimitAlert
          rateLimitInfo={rateLimitInfo}
          onResetReached={() => setRateLimitInfo(null)}
          onDismiss={() => setRateLimitInfo(null)}
        />
      </div>

      <section className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5">
        {messages.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Bot size={24} />
            </div>
            <h2 className="text-base font-semibold text-slate-800">
              Ask a course-specific question
            </h2>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
              Every answer is retrieved from teacher-approved lecture slides and notes with exact
              page citations.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatStreamMessage
              key={msg.id}
              message={msg}
              onSelectCitation={(citation) => setSelectedCitation(citation)}
            />
          ))
        )}
        <div ref={bottomRef} />
      </section>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <form onSubmit={handleSend} className="mt-3 flex items-center gap-2.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={streaming}
          placeholder="Ask about a lecture concept, formula, or definition..."
          className="h-12 flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-800 shadow-2xs outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={streaming || !input.trim()}
          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-brand px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {streaming ? <LoaderCircle size={16} className="animate-spin" /> : <Send size={16} />}
          <span>{streaming ? 'Streaming...' : 'Ask Tutor'}</span>
        </button>
      </form>

      <IntegratedDocViewerModal
        isOpen={Boolean(selectedCitation)}
        onClose={() => setSelectedCitation(null)}
        citation={selectedCitation}
      />
    </main>
  );
}
