import { describe, expect, it } from "vitest";
import { compress, decompress } from "./codec";

describe("Huffman Codec", () => {
  it("compresses and decompresses a standard alphanumeric string", () => {
    const input = "Hello World 12345 Huffman Coding in TypeScript 2026";
    const compressed = compress(input);
    const decompressed = decompress(compressed.binary);

    expect(decompressed.text).toBe(input);
    expect(compressed.stats.originalBytes).toBe(input.length);
  });

  it("achieves real size reduction on repetitive input", () => {
    const input =
      "aaaaaaaaaaaaaaaaaaaa bbbbbbbbbb cccccc dddd eee ff g 1111111111 ".repeat(
        20,
      );
    const compressed = compress(input);
    const decompressed = decompress(compressed.binary);

    expect(decompressed.text).toBe(input);
    expect(compressed.binary.length).toBeLessThan(input.length);
    expect(compressed.stats.totalSavingsPercent).toBeGreaterThan(40);
  });

  it("handles single-character edge cases", () => {
    const single = "a";
    const repeated = "ZZZZZZZZZZZZZZZZZZZZ";

    expect(decompress(compress(single).binary).text).toBe(single);
    expect(decompress(compress(repeated).binary).text).toBe(repeated);
  });

  it("supports all 63 allowed characters together", () => {
    const allAllowed =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ";
    const input = allAllowed.repeat(5);
    const compressed = compress(input);
    const decompressed = decompress(compressed.binary);

    expect(decompressed.text).toBe(input);
    expect(compressed.codeTable).toHaveLength(63);
  });

  it("rejects empty input and disallowed characters", () => {
    expect(() => compress("")).toThrow();
    expect(() => compress("hello!")).toThrow();
    expect(() => compress("hello_world")).toThrow();
    expect(() => compress("line1\nline2")).toThrow();
  });

  it("rejects corrupted or malformed .huff binaries", () => {
    const valid = compress("Test Huffman 123").binary;

    const badMagic = new Uint8Array(valid);
    badMagic[0] = 0x00;
    expect(() => decompress(badMagic)).toThrow();

    const truncated = valid.slice(0, 6);
    expect(() => decompress(truncated)).toThrow();

    const badPadding = new Uint8Array(valid);
    badPadding[4] = 9;
    expect(() => decompress(badPadding)).toThrow();
  });

  it("assigns unique node IDs to all deserialized tree nodes", () => {
    const input = "Huffman coding assigns unique IDs to every node 2026";
    const decompressed = decompress(compress(input).binary);

    const ids: string[] = [];
    const collect = (node: typeof decompressed.tree | null) => {
      if (!node) return;
      ids.push(node.id);
      collect(node.left);
      collect(node.right);
    };
    collect(decompressed.tree);

    expect(new Set(ids).size).toBe(ids.length);
  });
});
