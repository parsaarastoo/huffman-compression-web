# Huffman Compression & Decompression

**Live Demo:** [https://huffman-compression-web.vercel.app/](https://huffman-compression-web.vercel.app/)

A web application that performs lossless binary text compression and decompression using Huffman coding. It encodes alphanumeric strings (`a-z`, `A-Z`, `0-9`, and space) into self-contained `.huff` binary files and restores them with zero data loss.

## Features

- **Real Bit-Level Compression:** Packs variable-length Huffman codes directly into `Uint8Array` bytes rather than text `"0"`/`"1"` strings.
- **Self-Contained `.huff` Format:** Embeds the serialized Huffman tree inside the file header so any `.huff` file can be decoded independently.
- **Strict Validation:** Enforces the allowed 63-character alphabet on encode and verifies file signature, padding bounds, and tree integrity on decode.
- **Edge-Case Support:** Handles single-character inputs (e.g., `"AAAA"`) cleanly without infinite loops.
- **Analytics & Visualization:** Displays byte-level stats (payload vs. header overhead), hex dump preview, Huffman code table, and an interactive zoomable SVG tree.

## Binary File Format (`.huff`)

| Offset / Section | Size | Description |
| :--- | :--- | :--- |
| **Magic Bytes** | 4 bytes | ASCII `"HUFF"` (`0x48 0x55 0x46 0x46`) signature |
| **Padding Bits** | 1 byte | Number of trailing pad bits (`0`–`7`) in the final byte |
| **Serialized Tree** | Variable (bits) | Pre-order traversal (`0` = internal node, `1` + 8-bit ASCII = leaf) |
| **Compressed Payload** | Variable (bits) | Concatenated Huffman bit codes of the input string |

## Complexity Analysis

Let $n$ be the input length and $k$ be the number of unique characters ($k \le 63$):

- **Time Complexity:** $O(n + k \log k)$ using a custom binary Min-Heap.
- **Space Complexity:** $O(k)$ for the frequency map, heap, and Huffman tree (plus $O(n)$ for the output buffer).

## Tech Stack

- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS
- **Testing:** Vitest

## Project Structure

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── CodeTable.tsx
│   ├── HuffmanTreeVisualizer.tsx
│   ├── HuffmanWorkspace.tsx
│   └── StatsGrid.tsx
└── core/
    └── huffman/
        ├── bitStream.ts
        ├── codec.test.ts
        ├── codec.ts
        ├── minHeap.ts
        ├── types.ts
        └── validation.ts
```

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Available Scripts

```bash
npm test        # Run unit tests with Vitest
npm run lint    # Run ESLint
npm run build   # Create production build
```