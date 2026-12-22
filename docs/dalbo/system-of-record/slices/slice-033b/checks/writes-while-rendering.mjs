/**
 * slice-033b, case 24, by hand: writes one after another until the file named is there, then says how long each took.
 * Run from packages/dalbo beside a `pages render`, TEST_DALBO_STORE_DIR set to a scratch copy of the store:
 *
 *   node writes-while-rendering.mjs <a file to make when it's to stop>
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
const took = [];
let refused = 0;
while (!existsSync(process.argv[2])) {
  const from = performance.now();
  const { status } = spawnSync(
    "node",
    ["bin/dalbo.ts", "slice", "add", "--name", "while rendering"],
    { env: process.env },
  );
  took.push(Math.round(performance.now() - from));
  if (status !== 0) refused += 1;
}
took.sort((a, b) => a - b);
console.log({
  writes: took.length,
  refused,
  median: took[Math.floor(took.length / 2)],
  longest: took.at(-1),
});
