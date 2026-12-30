import fsPromises from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { setTimeout as sleep } from "node:timers/promises";

/**
 * Loaded before dalbo by `NODE_OPTIONS=--import=…` (slice-033b, CHECK-11a): a real write held partway, its journal
 * written and no log touched yet, for two seconds, the store's lock held all the while; then it goes on as it would have.
 */

const HELD_MS = 2000;
const { rename } = fsPromises;

fsPromises.rename = async (from, to) => {
  await rename(from, to);
  if (String(to).endsWith("/journal.jsonl")) await sleep(HELD_MS);
};
syncBuiltinESMExports();
