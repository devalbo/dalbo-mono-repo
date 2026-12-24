import { spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempFolder } from "../../../src/inTests/tempFolders.ts";
import { POOL_FILES } from "../../../src/pool/poolFiles.ts";

/** Real processes on one pool, in a throwaway folder: they start `node`, so a minute (slice-031h). */

const HELPER = join(import.meta.dirname, "..", "..", "helpers", "claimsAndHolds.ts");
const MINUTE_MS = 60_000;

const started = (pool: ReturnType<typeof tempFolder>, ...args: readonly unknown[]) => {
  const child = spawn(process.execPath, [HELPER, pool, ...args.map(String)], {
    stdio: ["ignore", "pipe", "inherit"],
  });
  let out = "";
  child.stdout.on("data", (chunk: Buffer) => {
    out += chunk.toString();
  });
  return { child, out: () => out };
};

describe("suites in processes of their own", () => {
  it(
    "that start together never hold more than the pool has, and each has its least",
    async () => {
      const pool = tempFolder("pool-");
      const suites = Array.from({ length: 4 }, () => started(pool, 5, 3, 150));
      await Promise.all(suites.map(({ child }) => once(child, "close")));
      const spans = suites.map(({ out }) => out().trim().split(" ").map(Number));
      const events = spans.flatMap(([workers = 0, from = 0, to = 0]) => [
        { at: from, change: workers },
        { at: to, change: -workers },
      ]);
      let held = 0;
      for (const { change } of events.toSorted((a, b) => a.at - b.at || a.change - b.change)) {
        held += change;
        expect(held).toBeLessThanOrEqual(5);
      }
      for (const [workers] of spans) expect(workers).toBeGreaterThanOrEqual(3);
    },
    MINUTE_MS,
  );

  it(
    "leave their slots free when they're killed",
    async () => {
      const pool = tempFolder("pool-");
      const { child } = started(pool, 1, 1, MINUTE_MS);
      await expect.poll(() => POOL_FILES.holder(pool, 1)?.pid, { timeout: 30_000 }).toBe(child.pid);
      child.kill("SIGKILL");
      await once(child, "close");
      expect(POOL_FILES.holder(pool, 1)).toBeUndefined();
    },
    MINUTE_MS,
  );
});
