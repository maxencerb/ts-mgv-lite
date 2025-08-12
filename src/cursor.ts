import { bitActive, ctz, flipBit } from "./bit";
import type { Tree } from "./tree";

/**
 * Stateful iterator and mutator over a `Tree` of 256-bit bitmaps.
 *
 * The cursor holds the current bitmaps for the selected branch and tracks
 * which levels have been modified via `flags`. This lets callers batch
 * updates and persist them with `flush()`.
 */
export class Cursor {
  private constructor(
    private tree: Tree,
    public level1: bigint,
    public level2: bigint,
    public level3: bigint,
    public flags: bigint
  ) {}

  /**
   * Returns the full 24-bit index (level1:8 | level2:8 | level3:8).
   */
  get index(): bigint {
    return this.flags & 0xffffffn; // 24 bits
  }

  /** Highest 8 bits of the index. */
  get index0(): number {
    return Number((this.flags & 0xff0000n) >> 16n);
  }

  /** Middle 8 bits of the index. */
  get index1(): number {
    return Number((this.flags & 0xff00n) >> 8n);
  }

  /** Lowest 8 bits of the index. */
  get index2(): number {
    return Number(this.flags & 0xffn);
  }

  set index0(value: number) {
    this.flags = (this.flags & ~0xff0000n) | (BigInt(value) << 16n);
  }

  set index1(value: number) {
    this.flags = (this.flags & ~0xff00n) | (BigInt(value) << 8n);
  }

  set index2(value: number) {
    this.flags = (this.flags & ~0xffn) | BigInt(value);
  }

  /** True if the level1 bitmap has been modified locally. */
  get level1Dirty(): boolean {
    return bitActive(this.flags, 24);
  }

  /** True if the level2 bitmap has been modified locally. */
  get level2Dirty(): boolean {
    return bitActive(this.flags, 25);
  }

  /** True if the level3 bitmap has been modified locally. */
  get level3Dirty(): boolean {
    return bitActive(this.flags, 26);
  }

  set level1Dirty(value: boolean) {
    if (value !== this.level1Dirty) {
      this.flags = flipBit(this.flags, 24);
    }
  }

  set level2Dirty(value: boolean) {
    if (value !== this.level2Dirty) {
      this.flags = flipBit(this.flags, 25);
    }
  }

  set level3Dirty(value: boolean) {
    if (value !== this.level3Dirty) {
      this.flags = flipBit(this.flags, 26);
    }
  }

  /**
   * Persists any locally modified level bitmaps back to the tree.
   */
  flush(): void {
    if (this.level1Dirty) {
      this.tree.setLevel1(this.level1);
      this.level1Dirty = false;
    }
    if (this.level2Dirty) {
      this.tree.setLevel2(this.index0, this.level2);
      this.level2Dirty = false;
    }
    if (this.level3Dirty) {
      this.tree.setLevel3(this.index0, this.index1, this.level3);
      this.level3Dirty = false;
    }
  }

  /**
   * Advances to the next active index, clearing bits along the way.
   *
   * Returns the new 24-bit index, or `undefined` if iteration is complete.
   */
  next(): bigint | undefined {
    this.level3 = flipBit(this.level3, this.index2);
    this.level3Dirty = true;
    let nextIndex2 = ctz(this.level3);
    if (nextIndex2 === 256) {
      this.tree.setLevel3(this.index0, this.index1, 0n);
      this.level3Dirty = false;
      this.level2 = flipBit(this.level2, this.index1);
      this.level2Dirty = true;
      let nextIndex1 = ctz(this.level2);
      if (nextIndex1 === 256) {
        this.tree.setLevel2(this.index0, 0n);
        this.level2Dirty = false;
        this.level1 = flipBit(this.level1, this.index0);
        this.level1Dirty = true;
        const nextIndex0 = ctz(this.level1);
        if (nextIndex0 === 256) return undefined;
        this.index0 = nextIndex0;
        this.level2 = this.tree.getLevel2(this.index0);
        nextIndex1 = ctz(this.level2);
      }
      this.index1 = nextIndex1;
      this.level3 = this.tree.getLevel3(this.index0, this.index1);
      nextIndex2 = ctz(this.level3);
    }
    this.index2 = nextIndex2;
    return this.index;
  }

  /**
   * Creates a cursor positioned at the first active index in the tree.
   */
  static fromFirst(tree: Tree): Cursor | undefined {
    const cursor = new Cursor(tree, 0n, 0n, 0n, 0n);
    cursor.level1 = tree.getLevel1();
    const index0 = ctz(cursor.level1);
    if (index0 === 256) return undefined;
    cursor.index0 = index0;

    cursor.level2 = tree.getLevel2(index0);
    cursor.index1 = ctz(cursor.level2);

    cursor.level3 = tree.getLevel3(index0, cursor.index1);
    cursor.index2 = ctz(cursor.level3);

    return cursor;
  }

  /**
   * Splits a 24-bit index into its three 8-bit components.
   */
  static getBranchIndexes(index: bigint): [number, number, number] {
    const level1 = Number((index >> 16n) & 0xffn);
    const level2 = Number((index >> 8n) & 0xffn);
    const level3 = Number(index & 0xffn);
    return [level1, level2, level3];
  }

  /**
   * Marks a given 24-bit index as active in the tree.
   */
  static setIndexActive(tree: Tree, index: bigint): void {
    const [level1, level2, level3] = this.getBranchIndexes(index);
    const cursor = new Cursor(
      tree,
      tree.getLevel1(),
      tree.getLevel2(level1),
      tree.getLevel3(level1, level2),
      0n
    );
    cursor.index0 = level1;
    cursor.index1 = level2;
    cursor.index2 = level3;
    if (!bitActive(cursor.level1, level1)) {
      cursor.level1 = flipBit(cursor.level1, level1);
      cursor.level1Dirty = true;
    }
    if (!bitActive(cursor.level2, level2)) {
      cursor.level2 = flipBit(cursor.level2, level2);
      cursor.level2Dirty = true;
    }
    if (!bitActive(cursor.level3, level3)) {
      cursor.level3 = flipBit(cursor.level3, level3);
      cursor.level3Dirty = true;
    }
    cursor.flush();
  }

  /**
   * Clears a given 24-bit index in the tree, if currently active.
   */
  static removeIndex(tree: Tree, index: bigint): void {
    const [level1, level2, level3] = this.getBranchIndexes(index);
    const cursor = new Cursor(
      tree,
      tree.getLevel1(),
      tree.getLevel2(level1),
      tree.getLevel3(level1, level2),
      0n
    );
    cursor.index0 = level1;
    cursor.index1 = level2;
    cursor.index2 = level3;
    if (bitActive(cursor.level1, level1)) {
      cursor.level1 = flipBit(cursor.level1, level1);
      cursor.level1Dirty = true;
    }
    if (bitActive(cursor.level2, level2)) {
      cursor.level2 = flipBit(cursor.level2, level2);
      cursor.level2Dirty = true;
    }
    if (bitActive(cursor.level3, level3)) {
      cursor.level3 = flipBit(cursor.level3, level3);
      cursor.level3Dirty = true;
    }
    cursor.flush();
  }
}
