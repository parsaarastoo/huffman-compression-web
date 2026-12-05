export class BitWriter {
  private bytes: number[] = [];
  private currentByte = 0;
  private bitCount = 0;
  private totalBits = 0;

  get lengthBits(): number {
    return this.totalBits;
  }

  writeBit(bit: 0 | 1): void {
    this.currentByte = (this.currentByte << 1) | (bit & 1);
    this.bitCount++;
    this.totalBits++;

    if (this.bitCount === 8) {
      this.bytes.push(this.currentByte);
      this.currentByte = 0;
      this.bitCount = 0;
    }
  }

  writeBits(bitString: string): void {
    for (let i = 0; i < bitString.length; i++) {
      this.writeBit(bitString[i] === "1" ? 1 : 0);
    }
  }

  writeByte(byte: number): void {
    for (let i = 7; i >= 0; i--) {
      this.writeBit(((byte >> i) & 1) as 0 | 1);
    }
  }

  finish(): { bytes: Uint8Array; paddingBits: number } {
    if (this.bitCount === 0) {
      return { bytes: new Uint8Array(this.bytes), paddingBits: 0 };
    }

    const paddingBits = 8 - this.bitCount;
    const paddedByte = this.currentByte << paddingBits;
    const output = new Uint8Array(this.bytes.length + 1);
    output.set(this.bytes);
    output[this.bytes.length] = paddedByte;

    return { bytes: output, paddingBits };
  }
}

export class BitReader {
  private bitIndex = 0;

  constructor(
    private readonly data: Uint8Array,
    private readonly totalValidBits: number,
  ) {}

  hasMoreBits(): boolean {
    return this.bitIndex < this.totalValidBits;
  }

  readBit(): 0 | 1 {
    if (this.bitIndex >= this.totalValidBits) {
      throw new Error("Unexpected end of compressed bitstream.");
    }

    const byteIndex = this.bitIndex >> 3;
    const bitOffset = 7 - (this.bitIndex & 7);
    this.bitIndex++;

    return ((this.data[byteIndex] >> bitOffset) & 1) as 0 | 1;
  }

  readByte(): number {
    let value = 0;
    for (let i = 0; i < 8; i++) {
      value = (value << 1) | this.readBit();
    }
    return value;
  }
}
