import type { Offer } from "./offer";

/**
 * Three-level 256-ary bitmap tree to track active tick indexes.
 *
 * Layout of `_tree`:
 * - index 0: level1 (256 bits)
 * - index 1..256: level2 nodes (one per level1 index)
 * - index 257.. (257 + 256*256 - 1): level3 leaves (256 per level2 node)
 *
 * Each entry stores a 256-bit bitmap in a bigint.
 *
 * `reads`/`writes` counters are for instrumentation to understand access costs.
 */
export class Tree {
  private _tree: bigint[] = Array(1 + 256 + 256 * 256).fill(0n);
  // offer id -> Offer
  private _offers: Record<number, Offer> = {};
  public reads: number = 0;
  public writes: number = 0;

  private _currentOfferCount: number = 0;

  constructor() {}

  /** Returns the level1 bitmap. */
  getLevel1(): bigint {
    this.reads++;
    return this._tree[0] as bigint;
  }

  /** Returns the level2 bitmap for a given level1 index. */
  getLevel2(level1: number): bigint {
    this.reads++;
    return this._tree[1 + level1] as bigint;
  }

  /** Returns the level3 bitmap for a given (level1, level2) pair. */
  getLevel3(level1: number, level2: number): bigint {
    this.reads++;
    return this._tree[1 + 256 + level1 * 256 + level2] as bigint;
  }

  /** Stores the level1 bitmap. */
  setLevel1(value: bigint): void {
    this.writes++;
    this._tree[0] = value;
  }

  /** Stores the level2 bitmap for a given level1 index. */
  setLevel2(level1: number, value: bigint): void {
    this.writes++;
    this._tree[1 + level1] = value;
  }

  /** Stores the level3 bitmap for a given (level1, level2) pair. */
  setLevel3(level1: number, level2: number, value: bigint): void {
    this.writes++;
    this._tree[1 + 256 + level1 * 256 + level2] = value;
  }
}
