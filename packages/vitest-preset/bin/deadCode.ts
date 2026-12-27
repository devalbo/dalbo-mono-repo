import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { shownWords, withoutJson } from "dalbo-brands";
import { toolIn, writeReport } from "dalbo-brands/print-report";
import { deadCodeCounts } from "#src/checks/checkCounts.ts";
import { deadCodeOf } from "#src/daily/deadCode/deadCode.ts";

/**
 * `pnpm dead-code` (slice-023c), for the dailies: what nothing uses, and what only a test does, by knip's two runs at once.
 * Prints one JSON object and exits 0, whatever it found; 2, with nothing on stdout, where knip couldn't run or be read.
 * With `--json`, the same as every checker's result (slice-023h).
 */

/** This repo, or the one given: its own test reads a small one. */
const { json, rest } = withoutJson(process.argv.slice(2));
const ROOT = resolve(rest[0] ?? join(import.meta.dirname, "..", "..", ".."));
const KNIP = join("node_modules", "knip");
/** Its report on this repo is some 60 kB. */
const MOST_BYTES = 64 * 1024 * 1024;

const readJson = (path: Parameters<typeof readFileSync>[0]): unknown =>
  JSON.parse(readFileSync(path, "utf8"));

/** What an entry file exports counts as used unless this is given: a package's `index.ts` would hide what nobody takes from it. */
const EVERYTHING = ["--include-entry-exports"] as const;
/** Without it here: every helper the tests share would be listed. */
const PRODUCTION = ["--production"] as const;

const reported = async (by: typeof EVERYTHING | typeof PRODUCTION): Promise<unknown> => {
  // With this it exits 0 whatever it finds, and still 2 where it can't run.
  const args = ["--reporter", "json", "--no-exit-code", ...by];
  const printed = await new Promise<Parameters<typeof JSON.parse>[0]>((done, reject) => {
    const settings = { cwd: ROOT, maxBuffer: MOST_BYTES };
    execFile(join(ROOT, "node_modules", ".bin", "knip"), args, settings, (error, stdout) => {
      if (error === null) done(stdout);
      else reject(new Error(error.message, { cause: error }));
    });
  });
  return JSON.parse(printed);
};

try {
  const [everything, production] = await Promise.all([reported(EVERYTHING), reported(PRODUCTION)]);
  const knipPackage = readJson(join(ROOT, KNIP, "package.json"));
  const daily = deadCodeOf({ knipPackage, everything, production });
  if (json)
    writeReport(
      json,
      {
        exit: 0,
        lines: [shownWords(`dead-code: ${String(daily.found.length)} found`)],
        counts: deadCodeCounts(daily),
      },
      {
        checker: "dead-code",
        measuredBy: [toolIn(new URL("../../../", import.meta.url), "knip")],
        root: ROOT,
      },
    );
  else process.stdout.write(`${JSON.stringify(daily, null, 2)}\n`);
} catch (error) {
  process.stderr.write(`dead-code: knip couldn't run, or be read: ${String(error)}\n`);
  process.exitCode = 2;
}
