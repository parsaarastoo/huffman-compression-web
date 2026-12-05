import { HuffmanWorkspace } from "@/components/HuffmanWorkspace";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-8 space-y-2">
        <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
          Data Structures &amp; Algorithms
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Huffman Compression &amp; Decompression
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          Encode alphanumeric strings into compact self-contained{" "}
          <code className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-xs text-slate-800">
            .huff
          </code>{" "}
          binary files with an embedded Huffman tree, and decode them back with
          zero data loss.
        </p>
      </header>

      <HuffmanWorkspace />
    </main>
  );
}
