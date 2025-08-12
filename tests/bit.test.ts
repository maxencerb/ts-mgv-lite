import { describe, it, expect } from "bun:test";
import { bitActive, ctz, flipBit } from "../src/bit";

describe("bit helpers", () => {
  it("ctz returns 256 for empty bitmap", () => {
    expect(ctz(0n)).toBe(256);
  });

  it("ctz returns index of least significant 1 bit", () => {
    for (let i = 0; i < 16; i++) {
      const x = 1n << BigInt(i);
      expect(ctz(x)).toBe(i);
    }
  });

  it("flipBit toggles state and bitActive reflects it", () => {
    let x = 0n;
    x = flipBit(x, 5);
    expect(bitActive(x, 5)).toBe(true);
    x = flipBit(x, 5);
    expect(bitActive(x, 5)).toBe(false);
  });
});


