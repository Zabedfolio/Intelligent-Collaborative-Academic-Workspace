'use client';

import { useMemo, useState } from 'react';
import { Filter, Search } from 'lucide-react';

function formatCompact(n) {
  const num = Number(n) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

export default function CostBreakdownTable({ rows = [] }) {
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [queryTypeFilter, setQueryTypeFilter] = useState('ALL');

  const departments = useMemo(() => {
    const unique = Array.from(new Set(rows.map((r) => r.department).filter(Boolean)));
    return ['ALL', ...unique];
  }, [rows]);

  const queryTypes = useMemo(() => {
    const unique = Array.from(new Set(rows.map((r) => r.queryType).filter(Boolean)));
    return ['ALL', ...unique];
  }, [rows]);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      const matchesSearch =
        !search.trim() ||
        row.courseCode?.toLowerCase().includes(search.toLowerCase()) ||
        row.courseName?.toLowerCase().includes(search.toLowerCase());
      const matchesDept = departmentFilter === 'ALL' || row.department === departmentFilter;
      const matchesType = queryTypeFilter === 'ALL' || row.queryType === queryTypeFilter;
      return matchesSearch && matchesDept && matchesType;
    });
  }, [rows, search, departmentFilter, queryTypeFilter]);

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Course & Department Token Cost Breakdown
          </h3>
          <p className="text-xs text-slate-500">
            Filter expenditure and token savings across courses, departments, and AI query types.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search course..."
              className="h-9 w-44 rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter size={13} className="text-slate-400" />
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'ALL' ? 'All Depts' : dept}
                </option>
              ))}
            </select>

            <select
              value={queryTypeFilter}
              onChange={(e) => setQueryTypeFilter(e.target.value)}
              aria-label="Filter by query type"
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              {queryTypes.map((qt) => (
                <option key={qt} value={qt}>
                  {qt === 'ALL' ? 'All Query Types' : qt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <th className="py-3 px-3">Course</th>
              <th className="py-3 px-3">Dept</th>
              <th className="py-3 px-3">Type</th>
              <th className="py-3 px-3 text-right">Queries</th>
              <th className="py-3 px-3 text-right">Cache Hits</th>
              <th className="py-3 px-3 text-right">Baseline Tokens</th>
              <th className="py-3 px-3 text-right">ICAW Actual</th>
              <th className="py-3 px-3 text-right">Savings %</th>
              <th className="py-3 px-3 text-right">Spend (USD)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400">
                  No matching course usage records found.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.courseId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{row.courseCode}</div>
                    <div className="text-[11px] text-slate-500 truncate max-w-56">{row.courseName}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {row.department}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-600">{row.queryType}</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold text-slate-800">{row.queries}</td>
                  <td className="py-3 px-3 text-right font-mono text-indigo-700 font-semibold">{row.cacheHits}</td>
                  <td className="py-3 px-3 text-right font-mono text-slate-500">{formatCompact(row.baselineTokens)}</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900">{formatCompact(row.actualTokens)}</td>
                  <td className="py-3 px-3 text-right">
                    <span className="inline-flex rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700">
                      {row.savingsPercent}%
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                    ${Number(row.spendUsd || 0).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
