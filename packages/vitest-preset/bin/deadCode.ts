import { join, resolve } from "node:path";
import { shownWords, withoutJson } from "dalbo-brands";
import { toolIn, writeReport } from "dalbo-brands/print-report";
import { deadCodeCounts } from "#src/checks/checkCounts.ts";
import { deadCodeOf } from "#src/daily/deadCode/deadCode.ts";
import { knipIn } from "#bin/dead/knip.ts";
import { readAt } from "./versions.ts";

/**
 * `pnpm dead-code` (slice-023c), for the dailies: what nothing uses, and what only a test does, by knip's two runs at once.
 * Prints one JSON object and exits 0, whatever it found; 2, with nothing on stdout, where knip couldn't run or be read.
 * With `--json`, the same as every checker's result (slice-023h).
 */

/** This repo, or the one given: its own test reads a small one. */
const { json, rest } = withoutJson(process.argv.slice(2));
const ROOT = resolve(rest[0] ?? join(import.meta.dirname, "..", "..", ".."));

try {
  const reports = await knipIn(ROOT);
  const daily = deadCodeOf(reports);
  if (json)
    await writeReport(
      json,
      {
        exit: 0,
        lines: [shownWords(`dead-code: ${String(daily.found.length)} found`)],
        counts: deadCodeCounts(daily),
      },
      {
        checker: "dead-code",
        measuredBy: [toolIn(new URL("../../../", import.meta.url), "knip")],
        readAt,
        root: ROOT,
      },
    );
  else process.stdout.write(`${JSON.stringify(daily, null, 2)}\n`);
} catch (error) {
  process.stderr.write(`dead-code: knip couldn't run, or be read: ${String(error)}\n`);
  process.exitCode = 2;
}
