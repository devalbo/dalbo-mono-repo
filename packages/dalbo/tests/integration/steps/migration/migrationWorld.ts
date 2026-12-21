import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { expect } from "vitest";
import { type FilePath, filePathSchema } from "../../../../src/adapters/ports.ts";
import {
  type MigrationReportLine,
  migrationReportLineSchema,
} from "../../../../scripts/migrate-boxes/migrate.contract.ts";
import { type Scenario, setStore } from "../../../helpers/featureWorld.ts";
import { rootOf } from "../../../helpers/jsonStoreHeld.ts";
import type { RelayAddress } from "../../../../src/facts/relayAddress.ts";
import { migrateBoxes, NO_RELAY, type RealRun, storeOf } from "../../../helpers/realDalbo.ts";
import { exported, type Row } from "../sliks/exportSteps.ts";

/**
 * slice-012f's scenarios' own state and reads (cl-rv1's verification plan, C1 to E1): the boxes each commit serves,
 * the header fields written by hand, the clock, and the rows before each run. Every count is the check's own, from the
 * fixture and `facts export` (answers 15 and 27); the report is read only to be held to them.
 */

/** Where the boxes are in the repo: a fixture's paths are under it, as the real boxes' are (answer 8). */
export const MESSAGES = "docs/dalbo/system-of-record/sliks/messages";
/** A run's clock when a scenario sets none: `TEST_DALBO_NOW`, so devalbo's seens have a time to hold (C6). */
const NOON = "2026-12-21T12:00:00.000Z";

/** A message's header fields, written by hand in the scenario, never read by a grammar of the checks' (answer 27). */
export interface Fields {
  readonly to: readonly string[];
  readonly at: string;
  readonly relations: readonly string[];
}

interface MigrationState {
  clock: string;
  readonly boxes: Map<string, Map<string, string>>;
  readonly fields: Map<string, Fields>;
  before: readonly string[] | null;
  author: string | null;
  commit: string | null;
  /** The relay the guard probes, `--relay` (answer 58): one nothing serves, unless a scenario serves the tests'. */
  relay: RelayAddress;
  /** The scenario's rehearsal folder, `--stage` (answer 68), once a run stages; and whether the last run did. */
  stage: FilePath | null;
  staged: boolean;
}

const states = new WeakMap<Scenario, MigrationState>();

export const stateOf = (world: Scenario): MigrationState => {
  const had = states.get(world);
  if (had !== undefined) return had;
  const state: MigrationState = {
    clock: NOON,
    boxes: new Map(),
    fields: new Map(),
    before: null,
    author: null,
    commit: null,
    relay: NO_RELAY,
    stage: null,
    staged: false,
  };
  states.set(world, state);
  return state;
};

/** The folder `Code.filesAt` serves a commit from in scenarios, `<TEST_DALBO_STORE_DIR>.code/<commit>/` (answer 8). */
const codeFolderOf = (world: Scenario, commit: string): FilePath =>
  filePathSchema.parse(join(`${storeOf(world.folder)}.code`, commit));

/** A box's file at `commit`, `path` under the boxes' folder, kept to read back as the before. */
export const serve = async (
  world: Scenario,
  commit: string,
  path: string,
  text: string,
): Promise<void> => {
  const file = join(codeFolderOf(world, commit), MESSAGES, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, text);
  const box = stateOf(world).boxes.get(commit) ?? new Map<string, string>();
  box.set(path, text);
  stateOf(world).boxes.set(commit, box);
};

/** The files a commit serves, by path under the boxes' folder. */
export const servedAt = (world: Scenario, commit: string): ReadonlyMap<string, string> => {
  const box = stateOf(world).boxes.get(commit);
  if (box === undefined) throw new Error(`the scenario serves nothing at ${commit}`);
  return box;
};

/** A box's own files at a commit: every one in `by-<agent>/` but its inbox and its indexes (the correspondence). */
export const boxFilesOf = (world: Scenario, commit: string, agent: string): readonly string[] =>
  [...servedAt(world, commit).keys()].filter((path) => {
    const [folder, name = ""] = path.split("/");
    return folder === `by-${agent}` && name !== "inbox.md" && !/^to-.+\.md$/u.test(name);
  });

/** The store's slik rows, as `facts export` gives them: dalbo's own read (answer 15). */
export const slikRows = async (world: Scenario): Promise<readonly Row[]> =>
  (await exported(world)).rows.filter((row) => String(row.type).startsWith("slik"));

/**
 * Each store's slik rows counted from its files, as the features' `nothing was written` counts them: no export, so a
 * store whose config a refusal is about is still read (R4, R10).
 */
const slikCounts = async (world: Scenario): Promise<readonly string[]> =>
  Object.entries(await world.storeCounts())
    // each store's slik facts by kind, never a file under the root, the report's among them (cl-ops1 msg 219, 3)
    .filter(([name]) => / slik[A-Z]/u.test(name))
    .map(([name, count]) => `${name} ${String(count)}`)
    .toSorted();

/** Runs the script, the store's slik rows noted first for `nothing is written`; `clanker` null leaves it unset. */
export const runMigration = async (
  world: Scenario,
  args: readonly string[],
  clanker: string | null,
): Promise<RealRun> => {
  stateOf(world).before = await slikCounts(world);
  stateOf(world).staged = args.includes("--stage");
  const run = await migrateBoxes(world.folder, [...args, "--relay", stateOf(world).relay], {
    DALBO_CLANKER: clanker ?? "",
    DALBO_STORE: setStore(),
    TEST_DALBO_NOW: stateOf(world).clock,
  });
  world.ranAlready(run);
  return run;
};

/** The store's slik rows are as they were before the last run. */
export const expectNothingWritten = async (world: Scenario): Promise<void> => {
  const before = stateOf(world).before;
  if (before === null) throw new Error("no migration has run in the scenario");
  expect(await slikCounts(world)).toEqual(before);
};

/** An author's report, `<JSON root>/sliks/migration/<author>.jsonl` (answer 9), each line by the contract's schema. */
export const reportOf = async (
  world: Scenario,
  author: string,
): Promise<readonly MigrationReportLine[]> => {
  const file = reportPathOf(world, author, "jsonl");
  if (!existsSync(file)) return [];
  return (await readFile(file, "utf8"))
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => migrationReportLineSchema.parse(JSON.parse(line)));
};

export const reportPathOf = (world: Scenario, author: string, kind: "jsonl" | "md"): FilePath => {
  const { stage, staged } = stateOf(world);
  // a staged run's report is beside its rows in the folder (answer 68)
  const folder =
    staged && stage !== null ? stage : join(rootOf(world.folder), "sliks", "migration");
  return filePathSchema.parse(join(folder, `${author}.${kind}`));
};

/** The lines of an author's last run, from its last `run` line on (answer 9: `Then the report has…`). */
export const lastRunOf = async (
  world: Scenario,
  author: string,
): Promise<readonly MigrationReportLine[]> => {
  const lines = await reportOf(world, author);
  const start = lines.findLastIndex((line) => line.kind === "run");
  if (start === -1) throw new Error(`${author}'s report has no run`);
  return lines.slice(start);
};

/** A message's key, `<writer>/<n>`, as the steps and tables name one. */
export const keyOf = (writer: string, n: number | string): string => `${writer}/${String(n)}`;

/** Each slik's id to its key, from the export's slikWritten rows. */
export const keysById = (rows: readonly Row[]): ReadonlyMap<string, string> =>
  new Map(
    rows
      .filter((row) => row.type === "slikWritten")
      .map((row) => [String(row.id), keyOf(String(row.writtenByAgent), String(row.slikNumber))]),
  );

/**
 * The rows of `type` whose slik is `key`: a `slikWritten` by its own writer and number, which it's keyed by and has no
 * `slikId` (cl-ops1 msg 219, 1); any other kind by the `slikWritten` its `slikId` names.
 */
export const rowsOfSlik = (rows: readonly Row[], type: string, key: string): readonly Row[] => {
  if (type === "slikWritten") {
    return rows.filter(
      (row) =>
        row.type === type && keyOf(String(row.writtenByAgent), String(row.slikNumber)) === key,
    );
  }
  const keys = keysById(rows);
  return rows.filter((row) => row.type === type && keys.get(String(row.slikId)) === key);
};

/** The report's listings by identity (answers 10, 67, 74): a box's files, its relations, its inbox's lines. */
export const listingsOf = (
  run: Awaited<ReturnType<typeof lastRunOf>>,
  agent: string,
): { readonly files: number; readonly relations: number; readonly lines: number } => {
  const box = `${MESSAGES}/by-${agent}/`;
  const inbox = `${box}inbox.md`;
  const listed = (whys: readonly string[]): number =>
    run.filter(
      (line) =>
        line.kind === "listed" &&
        whys.includes(line.why) &&
        line.path.startsWith(box) &&
        line.path !== inbox,
    ).length;
  // what's kept whole counts as listed: a header among the files, an inbox line for its fate (answer 67)
  const unmapped = (inInbox: boolean): number =>
    run.filter(
      (line) =>
        line.kind === "unmapped" && line.path.startsWith(box) && (line.path === inbox) === inInbox,
    ).length;
  const inboxListed = run.filter(
    (line) => line.kind === "listed" && line.path === inbox && !line.forTheRecord,
  ).length;
  return {
    files: listed(["header-unread", "not-a-message"]) + unmapped(false),
    relations: listed(["target-not-found", "no-box-here"]),
    lines: inboxListed + unmapped(true),
  };
};
