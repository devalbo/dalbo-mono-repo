import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { withoutJson } from "dalbo-brands";
import { toolIn, writeReport } from "dalbo-brands/print-report";
import { testsKeptCounts } from "#src/checks/checkCounts.ts";
import { keptAtLanding } from "#src/daily/testsKept/atLanding.ts";
import {
  type LandingTests,
  repoRootSchema,
  type TestsRecord,
  testsRecordSchema,
} from "#src/daily/testsKept/testsKept.contract.ts";
import { landingsSince, readAt, refuseUncommitted } from "#bin/kept/commits.ts";
import { listedNow } from "#bin/kept/listed.ts";

/**
 * `pnpm tests:kept <folder>` (slice-047f): every test there is beside those the folder's `tests.json` has, then that file
 * written over, and `landings/<commit>.json` for the commit it's run at. Run at each landing and by the daily.
 * **It exits 0 whatever it finds,** and 2, with nothing written, where it couldn't look. With `--json`, how many tests there are,
 * as every checker's result, and its words on stderr (slice-023h).
 */

/** The last record; null where none is kept yet. One that's there and can't be read is a throw, naming it. */
const keptIn = (file: ReturnType<typeof join>): TestsRecord | null => {
  if (!existsSync(file)) return null;
  try {
    return testsRecordSchema.parse(JSON.parse(readFileSync(file, "utf8")));
  } catch (error) {
    throw new Error(`${file} can't be read as a record of tests`, { cause: error });
  }
};

const written = (file: ReturnType<typeof join>, kept: TestsRecord | LandingTests) => {
  writeFileSync(file, `${JSON.stringify(kept, null, 2)}\n`);
};

const { json, rest } = withoutJson(process.argv.slice(2));
const { positionals } = parseArgs({ args: rest, allowPositionals: true });
/** This repo, or the one given second, as `tests:list` takes it. */
const ROOT = repoRootSchema.parse(
  resolve(positionals[1] ?? join(import.meta.dirname, "..", "..", "..")),
);

try {
  const [folder] = positionals;
  if (folder === undefined) throw new Error("name the folder its records are kept in");
  const record = join(folder, "tests.json");
  const was = keptIn(record);
  await refuseUncommitted(ROOT, folder);
  const now = await listedNow(ROOT);
  const landed = await landingsSince(ROOT, was);
  const { lines, landing } = keptAtLanding(was, now, landed);
  mkdirSync(join(folder, "landings"), { recursive: true });
  // The daily runs at a commit whose landing has its record already: that one is kept for good.
  const landings = join(folder, "landings", `${now.commit}.json`);
  if (!existsSync(landings)) written(landings, landing);
  written(record, now);
  await writeReport(
    json,
    { exit: 0, lines, counts: testsKeptCounts(landing) },
    {
      checker: "tests-kept",
      measuredBy: [toolIn(new URL("../../../", import.meta.url), "vitest")],
      readAt,
      root: ROOT,
    },
  );
} catch (error) {
  process.stderr.write(`tests-kept: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 2;
}
