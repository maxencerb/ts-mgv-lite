/**
 * Counts trailing zeros in a 256-bit bitmap represented as a bigint.
 *
 * We interpret the bitmap so that bit index 0 is the least-significant bit.
 * Returns 256 when there is no set bit (i.e. x === 0n).
 */
export function ctz(x: bigint): number {
  const xStr = x.toString(2);
  const lastOneIndex = xStr.lastIndexOf("1");
  if (lastOneIndex === -1) return 256;
  return xStr.length - 1 - lastOneIndex;
}

/**
 * Toggles the bit at `index` in the bitmap `x` (0 <= index < 256).
 */
export function flipBit(x: bigint, index: number): bigint {
  return x ^ (1n << BigInt(index));
}

/**
 * Returns true if the bit at `index` is set in `x`.
 */
export function bitActive(x: bigint, index: number): boolean {
  return (x & (1n << BigInt(index))) !== 0n;
}