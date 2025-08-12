import { describe, it, expect } from "bun:test";
import { Cursor } from "../src/cursor";
import { Tick } from "../src/tick";
import { Tree } from "../src/tree";

describe("Tree + Cursor", () => {
  it("activates indexes and iterates them in order", () => {
    const tree = new Tree();
    const prices = [0.9, 1.0, 1.1, 1.2];
    const indexes = prices.map((p) => Tick.fromPrice(p).index());
    for (const idx of indexes) {
      Cursor.setIndexActive(tree, idx);
    }

    const cursor = Cursor.fromFirst(tree);
    expect(cursor).toBeTruthy();
    if (!cursor) return;

    // The cursor starts at the first active index.
    const visited: bigint[] = [cursor.index];
    while (true) {
      const next = cursor.next();
      if (next === undefined) break;
      visited.push(next);
    }
    // Order should be ascending by index
    const expected = [...indexes].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    expect(visited.length).toBe(expected.length);
    for (let i = 0; i < expected.length; i++) {
      expect(visited[i]).toBe(expected[i] as bigint);
    }
  });
});


