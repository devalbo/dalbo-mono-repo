import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import {
  keptAtLanding,
  LANDING_MARK,
  landingsIn,
  landingsLogSchema,
} from "#src/daily/testsKept/atLanding.ts";
import { recordOf } from "#src/daily/testsKept/record.ts";
import {
  type LandingTests,
  listedCommitSchema,
  repoRootSchema,
  type TestsRecord,
  testsRecordSchema,
} from "#src/daily/testsKept/testsKept.contract.ts";
import { listingFaults } from "#src/daily/testsListed.ts";
import { changedPathSchema } from "#src/quick/quick.contract.ts";
import { listTests } from "./listTests.ts";
import { argumentsOf, ran } from "./ran.ts";

/**
 * `pnpm tests:kept <folder>` (slice-047f): every test there is beside those the folder's `tests.json` has, then that file
 * written over, and `landings/<commit>.json` for the commit it's run at. Run at each landing and by the daily.
 * **It exits 0 whatever it finds,** and 2, with nothing written, where it couldn't look.
 */

const git = async (cwd: typeof ROOT, args: ReturnType<typeof argumentsOf>) => {
  const { status, stdout, stderr } = await ran(changedPathSchema.parse(cwd), "git", args);
  if (status !== 0) throw new Error(`git ${args.join(" ")}: ${stderr}`);
  return stdout;
};

/** The last record; null where none is kept yet. One that's there and can't be read is a throw, naming it. */
const keptIn = (file: ReturnType<typeof join>): TestsRecord | null => {
  if (!existsSync(file)) return null;
  try {
    return testsRecordSchema.parse(JSON.parse(readFileSync(file, "utf8")));
  } catch (error) {
    throw new Error(`${file} can't be read as a record of tests`, { cause: error });
  }
};

const listedNow = async (): Promise<TestsRecord> => {
  const commit = listedCommitSchema.parse(
    (await git(ROOT, argumentsOf("rev-parse", "HEAD"))).trim(),
  );
  const listed = await listTests(ROOT, null);
  if (listed.length === 0) throw new Error(`no package in ${ROOT} has a Vitest config`);
  const faults = listingFaults(listed);
  if (faults.length > 0) throw new Error(faults.join("\n"));
  const files = listed.map(({ kind, report }) => ({
    kind,
    files: report.testResults.map(({ name, assertionResults }) => ({
      name,
      tests: assertionResults,
    })),
  }));
  return recordOf(commit, files, ROOT);
};

/** Each commit on the branch's own line since the last record, a merge by what it brought. */
const landingsSince = async (was: TestsRecord | null, now: TestsRecord) => {
  if (was === null) return [];
  const args = argumentsOf(
    "-c",
    "core.quotepath=off",
    "log",
    "--first-parent",
    "--diff-merges=first-parent",
    "--no-renames",
    "--no-color",
    "--name-only",
    `--format=${LANDING_MARK}%H %s`,
    `${was.commit}..${now.commit}`,
  );
  const log = await git(ROOT, args);
  return landingsIn(landingsLogSchema.parse(log));
};

const written = (file: ReturnType<typeof join>, kept: TestsRecord | LandingTests) => {
  writeFileSync(file, `${JSON.stringify(kept, null, 2)}\n`);
};

const { positionals } = parseArgs({ allowPositionals: true });
/** This repo, or the one given second, as `tests:list` takes it. */
const ROOT = repoRootSchema.parse(
  resolve(positionals[1] ?? join(import.meta.dirname, "..", "..", "..")),
);

try {
  const [folder] = positionals;
  if (folder === undefined) throw new Error("name the folder its records are kept in");
  const record = join(folder, "tests.json");
  const was = keptIn(record);
  const now = await listedNow();
  const { lines, landing } = keptAtLanding(was, now, await landingsSince(was, now));
  mkdirSync(join(folder, "landings"), { recursive: true });
  // The daily runs at a commit whose landing has its record already: that one is kept for good.
  const landings = join(folder, "landings", `${now.commit}.json`);
  if (!existsSync(landings)) written(landings, landing);
  written(record, now);
  for (const line of lines) process.stdout.write(`${line}\n`);
} catch (error) {
  process.stderr.write(`tests-kept: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 2;
}
