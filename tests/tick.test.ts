import { describe, it, expect } from "bun:test";
import { Tick } from "../src/tick";

describe("Tick", () => {
  it("creates from price and maps to index", () => {
    const t = Tick.fromPrice(1);
    expect(typeof t.index()).toBe("bigint");
  });

  it("toPrice returns fixed-point bigint", () => {
    const t = Tick.fromPrice(1.5);
    const p = t.toPrice();
    expect(typeof p).toBe("bigint");
    expect(p > 0n).toBe(true);
  });

  it("inboundFromOutbound divides by price", () => {
    const t = Tick.fromPrice(2);
    const outbound = 10n;
    const inbound = t.inboundFromOutbound(outbound);
    expect(inbound > 0n).toBe(true);
  });
});


