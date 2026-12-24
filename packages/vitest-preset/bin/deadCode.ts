import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { deadCodeOf } from "../src/daily/deadCode/deadCode.ts";

/**
 * `pnpm dead-code` (slice-023c), for the dailies: what nothing uses, and what only a test does, by knip's two runs at once.
 * Prints one JSON object and exits 0, whatever it found; 2, with nothing on stdout, where knip couldn't run or be read.
 */

/** This repo, or the one given: its own test reads a small one. */
const ROOT = process.argv[2] ?? join(import.meta.dirname, "..", "..", "..");
const KNIP = join("node_modules", "knip");
/** Its report on this repo is some 60 kB. */
const MOST_BYTES = 64 * 1024 * 1024;

const run = promisify(execFile);
const readJson = (path: Parameters<typeof readFileSync>[0]): unknown =>
  JSON.parse(readFileSync(path, "utf8"));

const reported = async (only: readonly "--production"[]): Promise<unknown> => {
  // With this it exits 0 whatever it finds, and still 2 where it can't run.
  const args = ["--reporter", "json", "--no-exit-code", ...only];
  const { stdout } = await run(join(ROOT, "node_modules", ".bin", "knip"), args, {
    cwd: ROOT,
    maxBuffer: MOST_BYTES,
  });
  return JSON.parse(stdout);
};

try {
  const [everything, production] = await Promise.all([reported([]), reported(["--production"])]);
  const knipPackage = readJson(join(ROOT, KNIP, "package.json"));
  const daily = deadCodeOf({ knipPackage, everything, production });
  process.stdout.write(`${JSON.stringify(daily, null, 2)}\n`);
} catch (error) {
  process.stderr.write(`dead-code: knip couldn't run, or be read: ${String(error)}\n`);
  process.exitCode = 2;
}
