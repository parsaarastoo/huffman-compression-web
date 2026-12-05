import { BitReader, BitWriter } from "./bitStream";
import { MinHeap } from "./minHeap";
import {
  CodeTableEntry,
  CompressionResult,
  DecompressionResult,
  HuffmanNode,
} from "./types";
import { isAllowedCharCode, validateInput } from "./validation";

const MAGIC_BYTES = [0x48, 0x55, 0x46, 0x46] as const; // "HUFF"
const HEADER_PREFIX_BYTES = 5; // 4B magic + 1B padding
const MAX_TREE_NODES = 125; // 2 * 63 - 1

function buildFrequencyMap(text: string): Map<string, number> {
  const freqMap = new Map<string, number>();
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    freqMap.set(ch, (freqMap.get(ch) ?? 0) + 1);
  }
  return freqMap;
}

function buildHuffmanTree(freqMap: Map<string, number>): HuffmanNode {
  let orderCounter = 0;
  const heap = new MinHeap<{ node: HuffmanNode; order: number }>((a, b) => {
    const freqDiff = (a.node.freq ?? 0) - (b.node.freq ?? 0);
    if (freqDiff !== 0) return freqDiff;
    return a.order - b.order;
  });

  const sortedEntries = Array.from(freqMap.entries()).sort(
    ([charA], [charB]) => charA.charCodeAt(0) - charB.charCodeAt(0),
  );

  for (const [char, freq] of sortedEntries) {
    const order = orderCounter++;
    heap.push({
      order,
      node: {
        id: `leaf-${order}`,
        char,
        freq,
        left: null,
        right: null,
      },
    });
  }

  while (heap.size > 1) {
    const leftEntry = heap.pop()!;
    const rightEntry = heap.pop()!;
    const order = orderCounter++;

    const parent: HuffmanNode = {
      id: `node-${order}`,
      char: null,
      freq: (leftEntry.node.freq ?? 0) + (rightEntry.node.freq ?? 0),
      left: leftEntry.node,
      right: rightEntry.node,
    };

    heap.push({ order, node: parent });
  }

  return heap.pop()!.node;
}

function generateCodeMap(root: HuffmanNode): Map<string, string> {
  const codeMap = new Map<string, string>();

  // Single unique character
  if (root.char !== null) {
    codeMap.set(root.char, "0");
    return codeMap;
  }

  function traverse(node: HuffmanNode, prefix: string): void {
    if (node.char !== null) {
      codeMap.set(node.char, prefix);
      return;
    }
    if (node.left) traverse(node.left, prefix + "0");
    if (node.right) traverse(node.right, prefix + "1");
  }

  traverse(root, "");
  return codeMap;
}

function serializeTree(node: HuffmanNode, writer: BitWriter): void {
  if (node.char !== null) {
    writer.writeBit(1);
    writer.writeByte(node.char.charCodeAt(0));
    return;
  }

  writer.writeBit(0);
  serializeTree(node.left!, writer);
  serializeTree(node.right!, writer);
}

function deserializeTree(reader: BitReader): HuffmanNode {
  let nodeCount = 0;

  function readNode(): HuffmanNode {
    nodeCount++;
    const currentId = nodeCount;

    if (nodeCount > MAX_TREE_NODES) {
      throw new Error("Corrupted Huffman tree structure.");
    }

    const marker = reader.readBit();
    if (marker === 1) {
      const charCode = reader.readByte();
      if (!isAllowedCharCode(charCode)) {
        throw new Error("Invalid character code in Huffman tree.");
      }
      return {
        id: `d-leaf-${currentId}`,
        char: String.fromCharCode(charCode),
        left: null,
        right: null,
      };
    }

    const left = readNode();
    const right = readNode();
    return {
      id: `d-node-${currentId}`,
      char: null,
      left,
      right,
    };
  }

  return readNode();
}

export function compress(input: string): CompressionResult {
  const validation = validateInput(input);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const freqMap = buildFrequencyMap(input);
  const tree = buildHuffmanTree(freqMap);
  const codeMap = generateCodeMap(tree);

  const writer = new BitWriter();

  serializeTree(tree, writer);
  const treeBits = writer.lengthBits;

  for (let i = 0; i < input.length; i++) {
    writer.writeBits(codeMap.get(input[i])!);
  }
  const payloadBits = writer.lengthBits - treeBits;

  const { bytes: streamBytes, paddingBits } = writer.finish();

  const binary = new Uint8Array(HEADER_PREFIX_BYTES + streamBytes.length);
  binary.set(MAGIC_BYTES, 0);
  binary[4] = paddingBits;
  binary.set(streamBytes, HEADER_PREFIX_BYTES);

  const codeTable: CodeTableEntry[] = Array.from(codeMap.entries())
    .map(([char, code]) => {
      const freq = freqMap.get(char)!;
      return {
        char,
        freq,
        code,
        bitsTotal: freq * code.length,
      };
    })
    .sort((a, b) => b.freq - a.freq || a.code.length - b.code.length);

  const originalBytes = input.length;
  const originalBits = originalBytes * 8;
  const compressedTotalBytes = binary.length;

  const totalSavingsPercent = Number(
    (((originalBytes - compressedTotalBytes) / originalBytes) * 100).toFixed(2),
  );
  const payloadSavingsPercent = Number(
    (((originalBits - payloadBits) / originalBits) * 100).toFixed(2),
  );

  return {
    binary,
    tree,
    codeTable,
    stats: {
      originalBytes,
      compressedTotalBytes,
      headerPrefixBytes: HEADER_PREFIX_BYTES,
      treeBits,
      payloadBits,
      paddingBits,
      totalSavingsPercent,
      payloadSavingsPercent,
    },
  };
}

export function decompress(data: Uint8Array): DecompressionResult {
  if (data.length < HEADER_PREFIX_BYTES + 1) {
    throw new Error("Invalid file format: file is too small.");
  }

  for (let i = 0; i < MAGIC_BYTES.length; i++) {
    if (data[i] !== MAGIC_BYTES[i]) {
      throw new Error("Invalid file signature: not a valid .huff file.");
    }
  }

  const paddingBits = data[4];
  if (paddingBits > 7) {
    throw new Error("Corrupted header: invalid padding value.");
  }

  const streamData = data.subarray(HEADER_PREFIX_BYTES);
  const totalValidBits = streamData.length * 8 - paddingBits;
  if (totalValidBits <= 0) {
    throw new Error("Invalid file: empty bitstream.");
  }

  const reader = new BitReader(streamData, totalValidBits);
  const tree = deserializeTree(reader);

  if (!reader.hasMoreBits()) {
    throw new Error("Invalid file: missing compressed payload.");
  }

  const chars: string[] = [];

  if (tree.char !== null) {
    while (reader.hasMoreBits()) {
      const bit = reader.readBit();
      if (bit !== 0) {
        throw new Error("Corrupted payload for single-character tree.");
      }
      chars.push(tree.char);
    }
  } else {
    let current = tree;
    while (reader.hasMoreBits()) {
      const bit = reader.readBit();
      current = bit === 0 ? current.left! : current.right!;

      if (current.char !== null) {
        chars.push(current.char);
        current = tree;
      }
    }

    if (current !== tree) {
      throw new Error("Corrupted payload: truncated Huffman code.");
    }
  }

  const text = chars.join("");
  return {
    text,
    tree,
    compressedBytes: data.length,
    decompressedBytes: text.length,
  };
}
