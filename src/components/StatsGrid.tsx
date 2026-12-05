"use client";

import type { CompressionStats } from "@/core/huffman/types";

interface StatsGridProps {
  stats: CompressionStats;
}

export function StatsGrid({ stats }: StatsGridProps) {
  const isTotalReduced = stats.totalSavingsPercent > 0;
  const headerTotalBits =
    stats.headerPrefixBytes * 8 + stats.treeBits + stats.paddingBits;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-medium text-slate-500">Original Size</p>
        <p className="mt-1 text-2xl font-bold text-slate-900">
          {stats.originalBytes.toLocaleString()}{" "}
          <span className="text-sm font-normal text-slate-500">Bytes</span>
        </p>
        <p className="mt-1 font-mono text-xs text-slate-500">
          {(stats.originalBytes * 8).toLocaleString()} bits (ASCII)
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-medium text-slate-500">Total .huff Size</p>
        <p className="mt-1 text-2xl font-bold text-slate-900">
          {stats.compressedTotalBytes.toLocaleString()}{" "}
          <span className="text-sm font-normal text-slate-500">Bytes</span>
        </p>
        <span
          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
            isTotalReduced
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {isTotalReduced
            ? `${stats.totalSavingsPercent}% saved`
            : `${Math.abs(stats.totalSavingsPercent)}% overhead (short input)`}
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-medium text-slate-500">Payload Savings</p>
        <p className="mt-1 text-2xl font-bold text-indigo-700">
          {stats.payloadSavingsPercent}%
        </p>
        <p className="mt-1 font-mono text-xs text-slate-500">
          {stats.payloadBits.toLocaleString()} /{" "}
          {(stats.originalBytes * 8).toLocaleString()} bits
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-medium text-slate-500">
          Header &amp; Tree Overhead
        </p>
        <p className="mt-1 text-2xl font-bold text-slate-900">
          {Math.ceil(headerTotalBits / 8)}{" "}
          <span className="text-sm font-normal text-slate-500">Bytes</span>
        </p>
        <p className="mt-1 font-mono text-xs text-slate-500">
          Meta: 5B | Tree: {stats.treeBits}b | Pad: {stats.paddingBits}b
        </p>
      </div>
    </div>
  );
}
