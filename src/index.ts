import { ctz } from "./bit";
import { Cursor } from "./cursor";
import { Offer } from "./offer";
import { Tick } from "./tick";
import { Tree } from "./tree";

/**
 * Demo script: builds a set of ticks, marks them active in a `Tree`,
 * iterates with a `Cursor`, and reports read/write instrumentation.
 */

// const test = Tick.fromPrice(1000);
// console.log(test);
// console.log(test.inboundFromOutbound(100_000n));

// console.log(ctz(0b0n));

// let currentTick = 1n;
// const ticks: bigint[] = [currentTick];
// for (let i = 0; i < 100; i++) {
//   currentTick += BigInt(Math.max(1, Math.ceil(Math.random() * 200_000)));
//   ticks.push(currentTick);
// }

// console.log(ticks);
let ticks: bigint[] = [
  // Tick.fromPrice(0.319).index(),
  // Tick.fromPrice(0.32).index(),
  // Tick.fromPrice(0.321).index(),
  // Tick.fromPrice(0.324).index(),
  // Tick.fromPrice(0.327).index(),
  // Tick.fromPrice(0.33).index(),
  // Tick.fromPrice(0.333).index(),
  // Tick.fromPrice(0.336).index(),
  // Tick.fromPrice(0.339).index(),
  // Tick.fromPrice(0.342).index(),
  // Tick.fromPrice(0.345).index(),
  // Tick.fromPrice(0.348).index(),
  // Tick.fromPrice(0.351).index(),
  // Tick.fromPrice(0.354).index(),
  // Tick.fromPrice(0.357).index(),
  // Tick.fromPrice(0.36).index(),
  // Tick.fromPrice(0.363).index(),
  // Tick.fromPrice(0.366).index(),
  // Tick.fromPrice(0.369).index(),
  // Tick.fromPrice(0.372).index(),
  // Tick.fromPrice(0.375).index(),
  // Tick.fromPrice(0.378).index(),
  // Tick.fromPrice(0.381).index(),
  // Tick.fromPrice(0.384).index(),
  // Tick.fromPrice(0.387).index(),
  // Tick.fromPrice(0.39).index(),
];
let currentPrice = 0.31

for (let i = 0; i < 1000; i++) {
  currentPrice *= 1.05;
  ticks.push(Tick.fromPrice(currentPrice).index());
}

console.log("ticks", ticks.length);

const tree = new Tree();
for (const tick of ticks) {
  Cursor.setIndexActive(tree, tick);
}

tree.reads = 0;
tree.writes = 0;
const cursor = Cursor.fromFirst(tree);
if (!cursor) {
  throw new Error("No cursor");
}
console.log("first", cursor.index);
console.log("first r/w", tree.reads, tree.writes);

let avgReads = 0;
let avgWrites = 0;

while (true) {
  tree.reads = 0;
  tree.writes = 0;
  const next = cursor.next();
  avgReads += tree.reads;
  avgWrites += tree.writes;
  if (!next) break;
}

console.log("total r/w", avgReads, avgWrites);

avgReads /= ticks.length;
avgWrites /= ticks.length;

console.log("avg r/w", avgReads, avgWrites);

tree.reads = 0;
tree.writes = 0;
cursor.flush();
console.log("flush r/w", tree.reads, tree.writes);
