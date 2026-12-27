import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { shownWords, withoutJson } from "dalbo-brands";
import { toolIn, writeReport } from "dalbo-brands/print-report";
import { lintDailiesCounts } from "#src/lintCounts/lintDailiesCounts.ts";
import { lintCountsOf } from "#src/lintCounts/lintCounts.ts";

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

const readJson = (path: Parameters<typeof readFileSync>[0]): unknown =>
  JSON.parse(readFileSync(path, "utf8"));

const reported = async (): Promise<unknown> => {
  // Without `--type-aware` the rules that need types don't run, and nothing says so.
  const args = ["--type-aware", "-c", "oxlint.dailies.config.ts", "-f", "json", "packages"];
  const printed = await new Promise<Parameters<typeof JSON.parse>[0]>((done, reject) => {
    const settings = { cwd: ROOT, maxBuffer: MOST_BYTES };
    execFile(join(ROOT, "node_modules", ".bin", "oxlint"), args, settings, (error, stdout) => {
      if (error === null) done(stdout);
      else reject(new Error(`${error.message}\n${stdout}`, { cause: error }));
    });
  });
  return JSON.parse(printed);
};

try {
  const oxlintPackage = readJson(join(ROOT, "node_modules", "oxlint", "package.json"));
  const counts = lintCountsOf({ oxlintPackage, report: await reported() });
  if (json) {
    const found = lintDailiesCounts(counts);
    const line = shownWords(
      `lint-dailies: ${String(counts.rulesRun)} rules, ${String(found.length)} counts`,
    );
    writeReport(
      json,
      { exit: 0, lines: [line], counts: found },
      {
        checker: "lint-dailies",
        measuredBy: [
          toolIn(new URL("../../../", import.meta.url), "oxlint"),
          `${String(counts.rulesRun)} rules`,
        ],
        root: ROOT,
      },
    );
  } else process.stdout.write(`${JSON.stringify(counts, null, 2)}\n`);
} catch (error) {
  process.stderr.write(`lint-dailies: oxlint couldn't run, or be read: ${String(error)}\n`);
  process.exitCode = 2;
}
