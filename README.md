# ts-mgv-lite

A tiny TypeScript playground that models an order-book like structure using a 3-level bitmap tree. It demonstrates:

- Active tick tracking with a compact tree of 256-bit bigints
- A `Cursor` that iterates and mutates the tree efficiently
- A simple `Tick` type for converting prices to a logarithmic tick space
- An `Offer` data model placeholder for future matching logic

## Quickstart

Install dependencies:

```bash
bun install
```

Run the demo script:

```bash
bun run src/index.ts
```

You should see output reporting the number of ticks and average reads/writes per step as the cursor advances.

## Concepts

### Tree (three-level bitmap)

`Tree` stores three layers of 256-bit bitmaps (as `bigint`). The 24-bit space is split as `level1:8 | level2:8 | level3:8`.

- `getLevel1`, `getLevel2(i)`, `getLevel3(i, j)` read the corresponding bitmaps.
- `setLevel1`, `setLevel2(i, v)`, `setLevel3(i, j, v)` write them.

`reads` and `writes` counters increment on every access so you can reason about access costs.

### Cursor (stateful iterator)

`Cursor` holds the current bitmaps and the 24-bit index. It tracks dirtiness per level and only flushes changed bitmaps back to the tree when needed.

- `fromFirst(tree)` positions at the first active index.
- `next()` advances to the next active index, clearing bits that were consumed.
- `setIndexActive(tree, index)` and `removeIndex(tree, index)` toggle activity for a given index.

### Tick (log price)

`Tick` converts between floating prices and a discrete log-scale tick space.

- `fromPrice(price)` -> `Tick`
- `toPrice()` -> fixed-point bigint price (scaled by 2^128)
- `inboundFromOutbound(outbound)` converts amounts using that fixed-point price
- `index()` maps the tick into a non-negative 24-bit index range

### Offer (data model)

`Offer` represents a limit offer anchored at a `Tick`. It’s a simple container today with linked-list fields to allow per-tick ordering.

## Testing

Run tests with Bun:

```bash
bun test
```

Tests live in `tests/` and aim to be descriptive, doubling as examples of how to use the API.

## Notes

This project was created with Bun. We prefer Bun over Node/npm/pnpm per local rules. See Bun docs at `https://bun.com`.
