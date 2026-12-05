export interface HuffmanNode {
  id: string;
  char: string | null;
  freq?: number;
  left: HuffmanNode | null;
  right: HuffmanNode | null;
}

export interface CodeTableEntry {
  char: string;
  freq: number;
  code: string;
  bitsTotal: number;
}

export interface CompressionStats {
  originalBytes: number;
  compressedTotalBytes: number;
  headerPrefixBytes: number;
  treeBits: number;
  payloadBits: number;
  paddingBits: number;
  totalSavingsPercent: number;
  payloadSavingsPercent: number;
}

export interface CompressionResult {
  binary: Uint8Array;
  tree: HuffmanNode;
  codeTable: CodeTableEntry[];
  stats: CompressionStats;
}

export interface DecompressionResult {
  text: string;
  tree: HuffmanNode;
  compressedBytes: number;
  decompressedBytes: number;
}
