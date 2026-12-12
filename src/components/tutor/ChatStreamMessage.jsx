'use client';

import { Fragment } from 'react';
import { Bot, Sparkles, User } from 'lucide-react';
import CitationBadge from './CitationBadge';
import ConfidenceMeter from './ConfidenceMeter';

function renderInlineFormatting(text, citations = [], onSelectCitation) {
  // Split on inline citations [doc: X, page: Y], inline code `...`, bold **...**, and inline math $...$
  const tokenRegex =
    /(\[doc:\s*[^,\]]+,\s*page:\s*\d+\]|`[^`]+`|\*\*[^*]+\*\*|\$[^$]+\$)/g;
  const parts = String(text || '').split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    const docMatch = part.match(/^\[doc:\s*([^,\]]+),\s*page:\s*(\d+)\]$/i);
    if (docMatch) {
      const resourceTitle = docMatch[1].trim();
      const pageNo = Number(docMatch[2]);
      const matched =
        citations.find(
          (c) =>
            Number(c.pageNo) === pageNo &&
            (c.resourceTitle || '').toLowerCase().includes(resourceTitle.toLowerCase())
        ) || { resourceTitle, pageNo, snippet: '' };

      return <CitationBadge key={`cit-${idx}`} citation={matched} onSelect={onSelectCitation} />;
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={`code-${idx}`}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[12px] text-indigo-700"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`bold-${idx}`} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('$') && part.endsWith('$')) {
      return (
        <span
          key={`math-${idx}`}
          className="mx-0.5 inline-block rounded bg-slate-50 px-1.5 py-0.5 font-serif italic text-slate-800"
        >
          {part.slice(1, -1)}
        </span>
      );
    }

    return <Fragment key={`txt-${idx}`}>{part}</Fragment>;
  });
}

function renderMarkdownBlocks(content, citations = [], onSelectCitation) {
  const blocks = String(content || '').split(/(```[\s\S]*?```|\$\$[\s\S]*?\$\$)/g);

  return blocks.map((block, index) => {
    if (!block) return null;

    if (block.startsWith('```') && block.endsWith('```')) {
      const lines = block.slice(3, -3).split('\n');
      const lang = lines[0]?.trim() || 'code';
      const code = (lines.length > 1 ? lines.slice(1) : lines).join('\n').trim();

      return (
        <div
          key={`codeblock-${index}`}
          className="my-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100"
        >
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span>{lang}</span>
          </div>
          <pre className="overflow-x-auto p-3.5 text-xs leading-relaxed">
            <code>{code}</code>
          </pre>
        </div>
      );
    }

    if (block.startsWith('$$') && block.endsWith('$$')) {
      return (
        <div
          key={`mathblock-${index}`}
          className="my-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center font-serif text-base italic text-slate-800"
        >
          {block.slice(2, -2).trim()}
        </div>
      );
    }

    return block
      .split('\n')
      .filter((line, i, arr) => line.trim() !== '' || (i > 0 && arr[i - 1].trim() !== ''))
      .map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={`sp-${index}-${lineIdx}`} className="h-2" />;

        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={`h3-${index}-${lineIdx}`} className="mt-3 mb-1 text-sm font-bold text-slate-900">
              {renderInlineFormatting(trimmed.slice(4), citations, onSelectCitation)}
            </h4>
          );
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={`li-${index}-${lineIdx}`} className="ml-2 flex items-start gap-2 text-sm leading-relaxed">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span>{renderInlineFormatting(trimmed.slice(2), citations, onSelectCitation)}</span>
            </div>
          );
        }

        return (
          <p key={`p-${index}-${lineIdx}`} className="text-sm leading-relaxed">
            {renderInlineFormatting(line, citations, onSelectCitation)}
          </p>
        );
      });
  });
}

export default function ChatStreamMessage({ message, onSelectCitation }) {
  const isUser = message?.role === 'user';
  const citations = message?.citations || [];

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
          <Bot size={16} />
        </div>
      )}

      <div
        className={`max-w-3xl rounded-2xl px-4 py-3 shadow-2xs ${
          isUser
            ? 'bg-brand text-white'
            : 'border border-slate-200/90 bg-white text-slate-700'
        }`}
      >
        {!isUser && (message.confidenceScore !== undefined || message.cached) && (
          <div className="mb-2.5 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2">
            {message.confidenceScore !== undefined && (
              <ConfidenceMeter
                score={message.confidenceScore}
                groundingLevel={message.groundingLevel}
              />
            )}
            {message.cached && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                <Sparkles size={10} />
                Cached
              </span>
            )}
          </div>
        )}

        {isUser ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
        ) : (
          <div className="space-y-1.5">
            {renderMarkdownBlocks(message.content, citations, onSelectCitation)}
          </div>
        )}

        {!isUser && citations.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Sources:
            </span>
            {citations.map((citation, idx) => (
              <CitationBadge
                key={`${citation.resourceId || idx}-${citation.pageNo}`}
                citation={citation}
                onSelect={onSelectCitation}
              />
            ))}
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700">
          <User size={16} />
        </div>
      )}
    </div>
  );
}
