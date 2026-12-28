import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { shownWords, withoutJson } from "dalbo-brands";
import { toolIn, writeReport } from "dalbo-brands/print-report";
import { z } from "zod";
import { deadCodeCounts } from "#src/checks/checkCounts.ts";
import { deadCodeOf, type KnipJson } from "#src/daily/deadCode/deadCode.ts";
import { withoutTests } from "#src/daily/deadCode/withoutTests.ts";

/**
 * `pnpm dead-code` (slice-023c), for the dailies: what nothing uses, and what only a test does, by knip's two runs at once.
 * Prints one JSON object and exits 0, whatever it found; 2, with nothing on stdout, where knip couldn't run or be read.
 * With `--json`, the same as every checker's result (slice-023h).
 */

/** This repo, or the one given: its own test reads a small one. */
const { json, rest } = withoutJson(process.argv.slice(2));
const ROOT = resolve(rest[0] ?? join(import.meta.dirname, "..", "..", ".."));
const KNIP = join("node_modules", "knip");
type KnipWord = Parameters<typeof join>[number];
/** Its report on this repo is some 60 kB. */
const MOST_BYTES = 64 * 1024 * 1024;

const jsonSchema = z.json();
const readJson = (path: Parameters<typeof readFileSync>[0]): KnipJson =>
  jsonSchema.parse(JSON.parse(readFileSync(path, "utf8")));

/** What an entry file exports counts as used unless this is given: a package's `index.ts` would hide what nobody takes from it. */
const EVERYTHING: readonly KnipWord[] = ["--include-entry-exports"];

const reported = async (by: readonly KnipWord[]): Promise<KnipJson> => {
  // With this it exits 0 whatever it finds, and still 2 where it can't run.
  const args = ["--reporter", "json", "--no-exit-code", ...by];
  const printed = await new Promise<Parameters<typeof JSON.parse>[0]>((done, reject) => {
    const settings = { cwd: ROOT, maxBuffer: MOST_BYTES };
    execFile(join(ROOT, "node_modules", ".bin", "knip"), args, settings, (error, stdout) => {
      if (error === null) done(stdout);
      else reject(new Error(error.message, { cause: error }));
    });
  });
  return jsonSchema.parse(JSON.parse(printed));
};

/** What only a test uses: this repo's settings with no test in them, in a folder of their own while knip reads them. */
const reportedWithoutTests = async (): ReturnType<typeof reported> => {
  const folder = mkdtempSync(join(tmpdir(), "dalbo-dead-code-"));
  try {
    const settings = join(folder, "knip.json");
    const text = readFileSync(join(ROOT, "knip.jsonc"), "utf8");
    writeFileSync(settings, withoutTests(text));
    return await reported(["--config", settings]);
  } finally {
    rmSync(folder, { recursive: true });
  }
};

try {
  const [everything, production] = await Promise.all([
    reported(EVERYTHING),
    reportedWithoutTests(),
  ]);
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
