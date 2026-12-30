import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { shownWords, withoutJson } from "dalbo-brands";
import { fileTextSchema } from "dalbo-limits";
import { toolIn, writeReport } from "dalbo-brands/print-report";
import { type LintOutput, lintOutputSchema } from "#src/codeSmells/counts.ts";
import { lintDailiesCounts } from "#src/lintCounts/lintDailiesCounts.ts";
import { lintCountsOf } from "#src/lintCounts/lintCounts.ts";
import { readAt } from "./versions.ts";

/**
 * `pnpm lint-dailies` (slice-023b), for the dailies: how many times the packages go against each of oxlint's rules in
 * `oxlint.dailies.config.ts`. Prints one JSON object and exits 0, whatever it counted; 2, with nothing on stdout, where
 * oxlint couldn't run or be read, or ran another number of rules than the list has. With `--json`, the same as every
 * checker's result (slice-023h).
 */

/** This repo, or the one given: its own test reads a small one. */
const { json, rest } = withoutJson(process.argv.slice(2));
const ROOT = resolve(rest[0] ?? join(import.meta.dirname, "..", "..", ".."));
/** Its report on this repo is some 8 MB. */
const MOST_BYTES = 256 * 1024 * 1024;

const reported = (): Promise<LintOutput> => {
  // Without `--type-aware` the rules that need types don't run, and nothing says so.
  const args = ["--type-aware", "-c", "oxlint.dailies.config.ts", "-f", "json", "packages"];
  const { promise, resolve: done, reject } = Promise.withResolvers<LintOutput>();
  const settings = { cwd: ROOT, maxBuffer: MOST_BYTES };
  execFile(join(ROOT, "node_modules", ".bin", "oxlint"), args, settings, (error, stdout) => {
    if (error === null) done(lintOutputSchema.parse(stdout));
    else reject(new Error(`${error.message}\n${stdout}`, { cause: error }));
  });
  return promise;
};

try {
  const oxlintPackage = fileTextSchema.parse(
    readFileSync(join(ROOT, "node_modules", "oxlint", "package.json"), "utf8"),
  );
  const report = await reported();
  const counts = lintCountsOf({ oxlintPackage, report });
  if (json) {
    const found = lintDailiesCounts(counts);
    const line = shownWords(
      `lint-dailies: ${String(counts.rulesRun)} rules, ${String(found.length)} counts`,
    );
    await writeReport(
      json,
      { exit: 0, lines: [line], counts: found },
      {
        checker: "lint-dailies",
        measuredBy: [
          toolIn(new URL("../../../", import.meta.url), "oxlint"),
          `${String(counts.rulesRun)} rules`,
        ],
        readAt,
        root: ROOT,
      },
    );
  } else process.stdout.write(`${JSON.stringify(counts, null, 2)}\n`);
} catch (error) {
  process.stderr.write(`lint-dailies: oxlint couldn't run, or be read: ${String(error)}\n`);
  process.exitCode = 2;
}
