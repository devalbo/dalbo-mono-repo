import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { kindsNoCheckRuns } from "#src/daily/devCheckFiles.ts";
import { repoRootSchema } from "#src/daily/testsKept/testsKept.contract.ts";
import {
  listedFromSchema,
  listingFaults,
  listingLines,
  loadedSaid,
} from "#src/daily/testsListed.ts";
import { listTests } from "./listTests.ts";

/**
 * `pnpm tests:list` (slice-031e): every test of every kind, none of them run.
 * **`--no-check-runs`** is `pnpm check`'s `tests-load` (slice-047c): only the kinds no check runs, so one of theirs that can't
 * load fails there, and how many there are in place of each.
 */

/** This repo, or the one given: its own test lists a small one. */
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { "no-check-runs": { type: "boolean", default: false } },
});
const ROOT = repoRootSchema.parse(
  resolve(positionals[0] ?? join(import.meta.dirname, "..", "..", "..")),
);
const kinds = values["no-check-runs"]
  ? kindsNoCheckRuns(readFileSync(join(ROOT, "package.json"), "utf8"))
  : null;

const all = await listTests(ROOT, kinds);
const faults = listingFaults(all);
const { passed, lines } =
  kinds === null
    ? {
        passed: faults.length === 0,
        lines: faults.length > 0 ? faults : listingLines(all, listedFromSchema.parse(ROOT)),
      }
    : loadedSaid(kinds, all);
for (const line of lines) process.stdout.write(`${line}\n`);
process.exitCode = passed ? 0 : 1;
