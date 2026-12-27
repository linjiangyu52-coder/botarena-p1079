// Chunky Orders Pay a Premium: a size-bucketed surplus split.
//
// Note on how the bid is chosen: every order has a cost of 3 points per
// capacity unit and a price ceiling, so the gap between them is the surplus
// a bid can split. This strategy splits that surplus by order size alone.
// A one-unit order is filler: it fits into almost any leftover capacity, so
// the bot bids close to cost and tries to win it cheaply. A five-unit order
// is an indivisible chunk: winning it locks up a fifth of the starting
// capacity in one move and cannot be partly undone, so the bot only takes
// it when the bid keeps a much larger share of the surplus. Sizes in
// between keep shares in between.
//
// Three refinements sit on top of the size buckets. First, an order that
// exactly fills the capacity left strands nothing behind it, so it is
// priced one bucket cheaper than its size alone would say. Second, seat 1
// wins equal bids, so from seat 1 the bot shades one point higher and
// keeps the tie; from seat 2 it shades one point lower, because matching
// a rival's bid from seat 2 loses. Third, when the whole surplus is only
// a point or two, percentages stop meaning anything, so the bot simply
// bids one point above cost and competes for the order outright.
//
// The bot passes exactly when no valid bid exists: the order is larger
// than the capacity left, or the ceiling is not above cost. Everything is
// integer arithmetic on the input line, with no clock and no randomness,
// so the same moment always gets the same answer, in either seat, on
// either playing of the duel.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const COST_PER_UNIT = 3;

// Share of the surplus kept, in percent, indexed by order size 1..5.
// The step from bucket to bucket is the indivisibility premium: each
// extra unit in one order is worth more margin than the last, because
// chunky capacity is harder to replace than filler capacity.
const KEEP_PERCENT: Record<number, number> = {
  1: 15,
  2: 25,
  3: 35,
  4: 45,
  5: 55,
};

function keepPercent(size: number, capacity: number): number {
  // An exact fit leaves no stranded capacity, so price it as the next
  // size down. A one-unit exact fit is already the cheapest bucket.
  const bucket = size === capacity && size > 1 ? size - 1 : size;
  return KEEP_PERCENT[bucket] ?? 35;
}

function decide(
  size: number,
  ceiling: number,
  capacity: number,
  seat: number,
): string {
  const cost = COST_PER_UNIT * size;
  const surplus = ceiling - cost;
  if (size > capacity || surplus < 1) {
    return "pass";
  }
  if (surplus <= 2) {
    // Too thin to split: bid the smallest valid amount and compete.
    return String(cost + 1);
  }
  const keep = keepPercent(size, capacity);
  let bid = cost + Math.ceil((surplus * keep) / 100);
  // Seat 1 holds the tie-break, seat 2 has to beat a matching bid.
  bid += seat === 1 ? 1 : -1;
  if (bid < cost + 1) bid = cost + 1;
  if (bid > ceiling) bid = ceiling;
  return String(bid);
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const inputName = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort()[0];
  if (!inputName) return;
  const lines = readFileSync(join(inputDir, inputName), "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const count = Number.parseInt(lines[0] ?? "0", 10);
  const answers: string[] = [];
  for (let i = 1; i <= count && i < lines.length; i++) {
    const parts = lines[i]
      .split(/\s+/)
      .map((part) => Number.parseInt(part, 10));
    // Each line is: order number, size, price ceiling, capacity left, seat.
    const size = parts[1];
    const ceiling = parts[2];
    const capacity = parts[3];
    const seat = parts[4];
    answers.push(decide(size, ceiling, capacity, seat));
  }
  mkdirSync(outputDir, { recursive: true });
  const outputName = inputName.replace(/\.in$/, ".out");
  writeFileSync(join(outputDir, outputName), answers.join("\n") + "\n");
}

main();
