"use client";

import { useMemo, useState } from "react";
import type { HuffmanNode } from "@/core/huffman/types";

interface PositionedNode {
  id: string;
  char: string | null;
  freq?: number;
  x: number;
  y: number;
}

interface PositionedEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  bit: "0" | "1";
}

interface HuffmanTreeVisualizerProps {
  tree: HuffmanNode;
  title?: string;
}

const LEAF_GAP = 64;
const LEVEL_GAP = 86;
const PADDING_X = 48;
const PADDING_Y = 44;

function computeLayout(root: HuffmanNode) {
  const nodes: PositionedNode[] = [];
  const edges: PositionedEdge[] = [];
  let leafIndex = 0;
  let maxDepth = 0;

  function place(node: HuffmanNode, depth: number): { x: number; y: number } {
    if (depth > maxDepth) maxDepth = depth;
    const y = PADDING_Y + depth * LEVEL_GAP;

    if (node.char !== null || (!node.left && !node.right)) {
      const x = PADDING_X + leafIndex * LEAF_GAP;
      leafIndex++;
      nodes.push({ id: node.id, char: node.char, freq: node.freq, x, y });
      return { x, y };
    }

    const leftPos = place(node.left!, depth + 1);
    const rightPos = place(node.right!, depth + 1);
    const x = (leftPos.x + rightPos.x) / 2;

    nodes.push({ id: node.id, char: null, freq: node.freq, x, y });

    edges.push({
      id: `${node.id}-L`,
      x1: x,
      y1: y,
      x2: leftPos.x,
      y2: leftPos.y,
      bit: "0",
    });
    edges.push({
      id: `${node.id}-R`,
      x1: x,
      y1: y,
      x2: rightPos.x,
      y2: rightPos.y,
      bit: "1",
    });

    return { x, y };
  }

  place(root, 0);

  const width = Math.max(
    360,
    PADDING_X * 2 + Math.max(leafIndex - 1, 1) * LEAF_GAP,
  );
  const height = Math.max(180, PADDING_Y * 2 + maxDepth * LEVEL_GAP + 24);

  return { nodes, edges, width, height };
}

export function HuffmanTreeVisualizer({
  tree,
  title = "Huffman Tree",
}: HuffmanTreeVisualizerProps) {
  const [zoom, setZoom] = useState(1);

  const layout = useMemo(() => computeLayout(tree), [tree]);
  const isSingleCharTree = tree.char !== null;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          <p className="text-xs text-slate-500">
            Left edge ={" "}
            <span className="font-mono font-bold text-indigo-600">0</span> |
            Right edge ={" "}
            <span className="font-mono font-bold text-rose-600">1</span>
            {isSingleCharTree && " (Single-character tree: fixed code 0)"}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))
            }
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            -
          </button>
          <span className="min-w-12 text-center font-mono text-xs text-slate-600">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() =>
              setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))
            }
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="max-h-[480px] overflow-auto bg-slate-50/70 p-4">
        <svg
          width={layout.width * zoom}
          height={layout.height * zoom}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="mx-auto block select-none"
        >
          {layout.edges.map((edge) => {
            const midX = (edge.x1 + edge.x2) / 2;
            const midY = (edge.y1 + edge.y2) / 2;
            const offset = edge.bit === "0" ? -10 : 10;

            return (
              <g key={edge.id}>
                <line
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke="#94a3b8"
                  strokeWidth={2}
                />
                <circle cx={midX + offset} cy={midY - 2} r={9} fill="#ffffff" />
                <text
                  x={midX + offset}
                  y={midY + 2}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  fill={edge.bit === "0" ? "#4f46e5" : "#e11d48"}
                  className="font-mono"
                >
                  {edge.bit}
                </text>
              </g>
            );
          })}

          {layout.nodes.map((node) => {
            const isLeaf = node.char !== null;
            const displayChar = node.char === " " ? "␣" : node.char;

            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                {isLeaf ? (
                  <>
                    <rect
                      x={-22}
                      y={-22}
                      width={44}
                      height={44}
                      rx={10}
                      fill="#eef2ff"
                      stroke="#4f46e5"
                      strokeWidth={2}
                    />
                    <text
                      y={node.freq !== undefined ? -2 : 5}
                      textAnchor="middle"
                      fontSize={15}
                      fontWeight={700}
                      fill="#1e1b4b"
                      className="font-mono"
                    >
                      {displayChar}
                    </text>
                    {node.freq !== undefined && (
                      <text
                        y={14}
                        textAnchor="middle"
                        fontSize={10}
                        fill="#4338ca"
                        className="font-mono"
                      >
                        {node.freq}
                      </text>
                    )}
                  </>
                ) : (
                  <>
                    <circle
                      r={18}
                      fill="#ffffff"
                      stroke="#64748b"
                      strokeWidth={2}
                    />
                    <text
                      y={4}
                      textAnchor="middle"
                      fontSize={11}
                      fontWeight={600}
                      fill="#334155"
                      className="font-mono"
                    >
                      {node.freq !== undefined ? node.freq : "•"}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
