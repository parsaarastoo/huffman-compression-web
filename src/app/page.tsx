import { HuffmanWorkspace } from "@/components/HuffmanWorkspace";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-8 space-y-1.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Huffman Compression &amp; Decompression
        </h1>
        <p className="text-sm text-slate-600">
          Lossless binary encoding into self-contained{" "}
          <code className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-xs text-slate-800">
            .huff
          </code>{" "}
          files with an embedded tree header.
        </p>
      </header>

      <HuffmanWorkspace />
    </main>
  );
}
