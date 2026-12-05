"use client";

import type { CodeTableEntry } from "@/core/huffman/types";

interface CodeTableProps {
  entries: CodeTableEntry[];
}

function formatChar(char: string) {
  if (char === " ") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
        ␣ Space
      </span>
    );
  }

  return (
    <span className="inline-flex h-7 min-w-7 items-center justify-center rounded bg-indigo-50 px-2 font-mono text-sm font-bold text-indigo-700">
      {char}
    </span>
  );
}

export function CodeTable({ entries }: CodeTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-bold text-slate-800">Huffman Code Table</h3>
        <span className="text-xs text-slate-500">
          {entries.length} unique {entries.length === 1 ? "symbol" : "symbols"}
        </span>
      </div>

      <div className="max-h-80 overflow-y-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-slate-50 text-xs text-slate-600">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Character</th>
              <th className="px-4 py-2.5 font-semibold">Frequency</th>
              <th className="px-4 py-2.5 font-semibold">Binary Code</th>
              <th className="px-4 py-2.5 font-semibold">Code Length</th>
              <th className="px-4 py-2.5 font-semibold">Total Bits</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => (
              <tr key={entry.char} className="hover:bg-slate-50/70">
                <td className="px-4 py-2">{formatChar(entry.char)}</td>
                <td className="px-4 py-2 font-mono text-slate-700">
                  {entry.freq}
                </td>
                <td className="px-4 py-2">
                  <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                    {entry.code}
                  </code>
                </td>
                <td className="px-4 py-2 text-slate-600">
                  {entry.code.length} {entry.code.length === 1 ? "bit" : "bits"}
                </td>
                <td className="px-4 py-2 font-mono text-slate-600">
                  {entry.bitsTotal}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
