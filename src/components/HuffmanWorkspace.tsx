"use client";

import { useMemo, useRef, useState } from "react";
import { compress, decompress } from "@/core/huffman/codec";
import type {
  CompressionResult,
  DecompressionResult,
} from "@/core/huffman/types";
import { validateInput } from "@/core/huffman/validation";
import { CodeTable } from "./CodeTable";
import { HuffmanTreeVisualizer } from "./HuffmanTreeVisualizer";
import { StatsGrid } from "./StatsGrid";

type ActiveTab = "compress" | "decompress";

const SAMPLE_TEXTS = [
  {
    label: "Standard Text",
    value:
      "Huffman coding is a greedy algorithm used for lossless data compression 2026",
  },
  {
    label: "High Compression",
    value: "aaaaaaaaaa bbbbbbb ccccc ddd ee f 00000000 11111111 "
      .repeat(12)
      .trim(),
  },
  {
    label: "Single Character",
    value: "AAAAAAAAAAAAAAAAAAAA",
  },
];

function formatHexPreview(bytes: Uint8Array, limit = 24): string {
  const slice = bytes.subarray(0, limit);
  const hex = Array.from(slice)
    .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
    .join(" ");
  return bytes.length > limit ? `${hex} ...` : hex;
}

export function HuffmanWorkspace() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("compress");

  const [inputText, setInputText] = useState("");
  const [fileName, setFileName] = useState("message");
  const [compressResult, setCompressResult] =
    useState<CompressionResult | null>(null);
  const [compressError, setCompressError] = useState<string | null>(null);

  const [decompressResult, setDecompressResult] =
    useState<DecompressionResult | null>(null);
  const [decompressError, setDecompressError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const liveValidation = useMemo(() => {
    if (inputText.length === 0) return null;
    return validateInput(inputText);
  }, [inputText]);

  function handleCompress() {
    setCompressError(null);
    try {
      const result = compress(inputText);
      setCompressResult(result);
    } catch (err) {
      setCompressResult(null);
      setCompressError(
        err instanceof Error ? err.message : "Compression failed.",
      );
    }
  }

  function handleDownloadHuff() {
    if (!compressResult) return;
    const cleanName =
      fileName.trim().replace(/[^a-zA-Z0-9_-]/g, "") || "compressed";
    const blob = new Blob([compressResult.binary.slice()], {
      type: "application/octet-stream",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${cleanName}.huff`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function processHuffBuffer(buffer: ArrayBuffer, name: string) {
    setDecompressError(null);
    setUploadedFileName(name);
    try {
      const bytes = new Uint8Array(buffer);
      const result = decompress(bytes);
      setDecompressResult(result);
    } catch (err) {
      setDecompressResult(null);
      setDecompressError(
        err instanceof Error ? err.message : "Invalid .huff file.",
      );
    }
  }

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    await processHuffBuffer(buffer, file.name);
  }

  function handleTestLastCompressed() {
    if (!compressResult) return;
    setActiveTab("decompress");
    setDecompressError(null);
    setUploadedFileName(`${fileName.trim() || "compressed"}.huff (in-memory)`);
    try {
      const result = decompress(compressResult.binary);
      setDecompressResult(result);
    } catch (err) {
      setDecompressResult(null);
      setDecompressError(
        err instanceof Error ? err.message : "Decompression failed.",
      );
    }
  }

  async function handleCopyDecompressed() {
    if (!decompressResult) return;
    await navigator.clipboard.writeText(decompressResult.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleDownloadTxt() {
    if (!decompressResult) return;
    const blob = new Blob([decompressResult.text], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "decompressed.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab("compress")}
          className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
            activeTab === "compress"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Compress
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("decompress")}
          className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
            activeTab === "decompress"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Decompress
        </button>
      </div>

      {activeTab === "compress" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="huffman-input"
                className="text-sm font-bold text-slate-800"
              >
                Input Text (allowed:{" "}
                <span className="font-mono text-indigo-700">
                  a-z, A-Z, 0-9, space
                </span>
                )
              </label>

              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_TEXTS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setInputText(sample.value);
                      setCompressError(null);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="huffman-input"
              rows={5}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text using only a-z, A-Z, 0-9, and spaces..."
              className={`w-full rounded-xl border p-3.5 font-mono text-sm text-slate-900 outline-none transition focus:ring-2 ${
                liveValidation && !liveValidation.valid
                  ? "border-rose-400 bg-rose-50/40 focus:ring-rose-200"
                  : "border-slate-300 bg-slate-50/40 focus:border-indigo-500 focus:ring-indigo-100"
              }`}
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">
                Length:{" "}
                <strong className="font-mono text-slate-800">
                  {inputText.length}
                </strong>{" "}
                characters
              </span>

              {liveValidation && !liveValidation.valid && (
                <span className="font-medium text-rose-600">
                  {liveValidation.error}{" "}
                  {liveValidation.invalidChars &&
                    liveValidation.invalidChars.length > 0 && (
                      <span className="font-mono">
                        (
                        {liveValidation.invalidChars
                          .map((c) => JSON.stringify(c))
                          .join(", ")}
                        )
                      </span>
                    )}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCompress}
                disabled={
                  inputText.length === 0 ||
                  (liveValidation !== null && !liveValidation.valid)
                }
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Compress Text
              </button>

              {compressResult && (
                <>
                  <div className="flex items-center overflow-hidden rounded-xl border border-slate-300 bg-white">
                    <input
                      type="text"
                      value={fileName}
                      onChange={(e) => setFileName(e.target.value)}
                      className="w-32 px-3 py-2 font-mono text-xs text-slate-800 outline-none"
                      aria-label="Output file name"
                    />
                    <span className="border-l border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs text-slate-500">
                      .huff
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadHuff}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    Download .huff
                  </button>

                  <button
                    type="button"
                    onClick={handleTestLastCompressed}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                  >
                    Verify Decompression →
                  </button>
                </>
              )}
            </div>

            {compressError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {compressError}
              </div>
            )}
          </div>

          {compressResult && (
            <>
              <StatsGrid stats={compressResult.stats} />

              <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-100 shadow-sm">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-300">
                    Binary Preview (Hex Dump)
                  </span>
                  <span className="font-mono text-emerald-400">
                    48 55 46 46 = &quot;HUFF&quot; | Byte[4] = Padding (
                    {compressResult.stats.paddingBits} bits)
                  </span>
                </div>
                <p className="overflow-x-auto font-mono text-xs tracking-wider text-indigo-300">
                  {formatHexPreview(compressResult.binary)}
                </p>
              </div>

              <HuffmanTreeVisualizer tree={compressResult.tree} />
              <CodeTable entries={compressResult.codeTable} />
            </>
          )}
        </div>
      )}

      {activeTab === "decompress" && (
        <div className="space-y-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              void handleFileSelect(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition ${
              isDragging
                ? "border-indigo-500 bg-indigo-50"
                : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50/70"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".huff,application/octet-stream"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                void handleFileSelect(file);
                e.target.value = "";
              }}
            />

            <p className="text-base font-bold text-slate-800">
              Drop a <span className="font-mono text-indigo-600">.huff</span>{" "}
              file here, or click to browse
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Validates the binary signature, deserializes the embedded Huffman
              tree, and restores the original string.
            </p>
            {uploadedFileName && (
              <p className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 font-mono text-xs text-slate-700">
                Selected file: {uploadedFileName}
              </p>
            )}
          </div>

          {decompressError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {decompressError}
            </div>
          )}

          {decompressResult && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-emerald-800">
                      Decompression Successful
                    </h3>
                    <p className="font-mono text-xs text-slate-500">
                      {decompressResult.compressedBytes} Bytes (.huff) →{" "}
                      {decompressResult.decompressedBytes} Bytes (Text)
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCopyDecompressed}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      {copied ? "Copied" : "Copy Text"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadTxt}
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Download .txt
                    </button>
                  </div>
                </div>

                <textarea
                  readOnly
                  rows={5}
                  value={decompressResult.text}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-sm text-slate-900 outline-none"
                />
              </div>

              <HuffmanTreeVisualizer
                tree={decompressResult.tree}
                title="Reconstructed Huffman Tree (from .huff header)"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
