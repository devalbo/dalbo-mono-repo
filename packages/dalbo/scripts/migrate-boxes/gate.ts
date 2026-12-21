import { lineBreak, message, value } from "@optique/core/message";
import { z } from "zod";
import { type Context, type FilePath, filePathSchema } from "../../src/adapters/ports.ts";
import { findRoot } from "../../src/commands/repoRoot.ts";
import { type CommandResult, failed, succeeded } from "../../src/commands/result.ts";
import { DALBO_RELAY } from "../../src/facts/relayAddress.ts";
import { guardRefusal, jsonRootAt } from "./guard.ts";
import type { AgentName } from "../../src/facts/kinds/brands.ts";
import type { JsonRoot } from "../../src/facts/json/jsonFiles.ts";
import {
  MIGRATION_GATE_CONDITIONS,
  type MigrationGate,
  type MigrationGateRun,
  type MigrationGateLine,
  type MigrationAccepted,
  migrationAcceptedSchema,
  type MigrationReportLine,
  migrationReportLineSchema,
  NOTHING_WRITTEN_YET,
  type ReportedLine,
  reportedLineSchema,
} from "./migrate.contract.ts";
import { authorRefusal } from "./migrate.ts";
import { reportPathsOf } from "./rows/reportFile.ts";
import { withStore } from "../../src/commands/storeAccess.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { comparedOfStaged, comparedOfStore, rowsApart } from "./stage/compare.ts";
import { stagedIn, stagedPathsOf } from "./stage/folder.ts";

/**
 * `migrateBoxes --gate` (slice-012f's answers 34, 37, 67): every author's report read, each author's last run, and the
 * seven conditions held or not: a line each held, or `MIGRATION_GATE_FAILED` naming each author and line that fails.
 * `unmapped-accepted` reads devalbo's `sliks/migration/accepted.json` beside the reports, none accepted where it isn't
 * there. It writes nothing. Refused as the run is, before anything is read: the author, the root, the guard.
 */

type Line = MigrationReportLine;
type Condition = (typeof MIGRATION_GATE_CONDITIONS)[number];
export type Failed = Extract<MigrationGateLine, { readonly held: false }>;

/** An author's report as read: its last run's lines, and those that don't read as the contract's. */
export interface Read {
  readonly author: AgentName;
  readonly last: readonly Line[];
  readonly unread: readonly ReportedLine[];
}

/** A line that doesn't read as the contract's, but says it's a difference: `differences-allowed`'s. */
const DIFFERENCE = z.object({ kind: z.literal("difference") });

export const failing = (condition: Condition, author: AgentName, line: ReportedLine): Failed => ({
  held: false,
  condition,
  author,
  line,
});

/** An author's report at `path`, or the failure saying it isn't there. */
export const reportOf = async (
  ctx: Context,
  path: FilePath,
  author: AgentName,
): Promise<Read | Failed> => {
  if (!(await ctx.files.exists(path)))
    return failing(
      "every-author-reported",
      author,
      reportedLineSchema.parse(`no report at ${path}`),
    );
  const raw = (await ctx.files.readText(path)).split("\n").filter((line) => line !== "");
  const lines: Line[] = [];
  const unread: ReportedLine[] = [];
  for (const text of raw) {
    const parsed = migrationReportLineSchema.safeParse(JSON.parse(text));
    if (parsed.success) lines.push(parsed.data);
    else unread.push(reportedLineSchema.parse(text));
  }
  const start = lines.findLastIndex((line) => line.kind === "run");
  return { author, last: lines.slice(Math.max(start, 0)), unread };
};

/** The `unmapped` lines standing in for `instead`, on an inbox or not. */
const unmappedOf = (lines: readonly Line[], instead: string) =>
  lines.filter((line) => line.kind === "unmapped" && line.instead === instead).length;

const listedOf = (lines: readonly Line[], whys: readonly string[]) =>
  lines.flatMap((line) => (line.kind === "listed" && whys.includes(line.why) ? [line] : []));

/** Answer 10's identities over a counts line, from the run's own lines; the inbox's by what's listed for its fate (answer 60, Q8). */
const countsHeld = (last: readonly Line[]): boolean =>
  last.every((counts) => {
    if (counts.kind !== "counts") return true;
    const files = listedOf(last, ["header-unread", "not-a-message"]).length;
    const named = listedOf(last, ["target-not-found", "no-box-here"]).filter(
      ({ path }) => !path.endsWith("/inbox.md"),
    );
    const inboxListed = last.filter(
      (line) => line.kind === "listed" && !line.forTheRecord && line.path.endsWith("/inbox.md"),
    ).length;
    return (
      counts.files === counts.rows + files + unmappedOf(last, "FORM_UNKNOWN") &&
      counts.relationsNamed === counts.relationRows + named.length + counts.waiting &&
      counts.inboxLines === counts.linesSeen + inboxListed + unmappedOf(last, "TIME_UNPLACED")
    );
  });

const said = (line: Line): ReportedLine => reportedLineSchema.parse(JSON.stringify(line));

/** Each condition's failures over one author's report. */
const failuresOf = (
  { author, last, unread }: Read,
  commit: string | undefined,
  accepted: MigrationAccepted,
): readonly Failed[] => {
  const [run] = last;
  return [
    ...unread.map((text) =>
      failing(
        DIFFERENCE.safeParse(JSON.parse(text)).success
          ? "differences-allowed"
          : "every-author-reported",
        author,
        text,
      ),
    ),
    ...(run?.kind === "run" && run.commit !== commit
      ? [failing("one-commit", author, said(run))]
      : []),
    ...(countsHeld(last)
      ? []
      : last
          .filter(({ kind }) => kind === "counts")
          .map((line) => failing("counts-hold", author, said(line)))),
    ...last
      .filter(({ kind }) => kind === "waiting")
      .map((line) => failing("nothing-waiting", author, said(line))),
    ...listedOf(last, ["header-unread"]).map((line) =>
      failing("every-header-read", author, said(line)),
    ),
    ...last.flatMap((line) =>
      line.kind === "unmapped" &&
      !accepted.some(({ path, line: at }) => path === line.path && at === line.line)
        ? [failing("unmapped-accepted", author, said(line))]
        : [],
    ),
  ];
};

/** What a gate over a staging adds (answers 68, 69): the rows that differ, or that the store holds none yet. */
export interface StagedChecked {
  readonly failures: readonly Failed[];
  readonly note: typeof NOTHING_WRITTEN_YET | null;
}

/** The conditions a gate holds: the eighth over a staging alone. */
const conditionsOf = (staged: StagedChecked | null) =>
  MIGRATION_GATE_CONDITIONS.filter(
    (condition) => staged !== null || condition !== "rows-as-staged",
  );

/** The gate's answer over the reports read: the conditions held, or the failures. */
export const gateOver = (
  reads: readonly (Read | Failed)[],
  accepted: MigrationAccepted = [],
  staged: StagedChecked | null = null,
): CommandResult<readonly MigrationGateLine[]> => {
  const read = reads.flatMap((each) => ("last" in each ? [each] : []));
  const [first] = read.flatMap(({ last }) =>
    last.flatMap((line) => (line.kind === "run" ? [line.commit] : [])),
  );
  const failures = [
    ...reads.flatMap((each) => ("last" in each ? [] : [each])),
    ...read.flatMap((each) => failuresOf(each, first, accepted)),
    ...(staged?.failures ?? []),
  ];
  const note = staged?.note ?? null;
  if (failures.length === 0)
    return succeeded(
      conditionsOf(staged).map((condition): MigrationGateLine =>
        condition === "rows-as-staged" && note !== null
          ? { held: true, condition, note }
          : { held: true, condition },
      ),
    );
  return failed("MIGRATION_GATE_FAILED", [
    ...message`the gate doesn't hold: ${value(String(failures.length))} line(s) fail`,
    ...failures.flatMap(
      ({ condition, author, line }) =>
        message`${lineBreak()}${condition}: ${value(author)}: ${line}`,
    ),
  ]);
};

/** devalbo's accepted `unmapped` lines: none where the file isn't there; the gate failing where it can't be read. */
export const acceptedOf = async (
  ctx: Context,
  root: JsonRoot,
): Promise<CommandResult<MigrationAccepted>> => {
  const path = filePathSchema.parse(`${root}/sliks/migration/accepted.json`);
  if (!(await ctx.files.exists(path))) return succeeded([]);
  const text = await ctx.files.readText(path);
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    // not JSON: read as null, which no list is
  }
  const accepted = migrationAcceptedSchema.safeParse(json);
  return accepted.success
    ? succeeded(accepted.data)
    : failed(
        "MIGRATION_GATE_FAILED",
        message`${value(path)} can't be read as the accepted lines: ${z.prettifyError(accepted.error)}${lineBreak()}put it right: a list of { path, line, because }`,
      );
};

const NO_JSON_PART = reportedLineSchema.parse("the store has no jsonl-fs part, so no report");

/** Each author's report at the store's JSON root, or that there's none to read. */
const storeReports = (ctx: Context, jsonRoot: JsonRoot | null, run: MigrationGateRun) =>
  Promise.all(
    run.agents.map(({ short }) =>
      jsonRoot === null
        ? Promise.resolve(failing("every-author-reported", short, NO_JSON_PART))
        : reportOf(ctx, reportPathsOf(jsonRoot, short).lines, short),
    ),
  );

/**
 * The gate over a staging (answers 68 to 70): the folder's reports; and once the store holds a row of a staged author,
 * the store's reports too, every condition over them, and `rows-as-staged` comparing the rows; before, held, nothing
 * written yet. No relay probed: it reads the store, writes nothing.
 */
const stagedGate = async (
  ctx: Context,
  { from, root, folder }: { from: FilePath; root: FilePath; folder: FilePath },
  run: MigrationGateRun,
): Promise<CommandResult<readonly MigrationGateLine[]>> => {
  const jsonRoot = await jsonRootAt(ctx, root);
  const accepted = jsonRoot === null ? succeeded([]) : await acceptedOf(ctx, jsonRoot);
  if (!accepted.success) return accepted;
  const args = { author: agentSchema.parse(run.author), relay: run.relay };
  const held = await withStore(ctx, from, args, async (store) =>
    succeeded(await comparedOfStore(store)),
  );
  if (!held.success) return held;
  const staged = await stagedIn(ctx, folder);
  const sitting = held.data.some(({ owner }) => staged.has(String(owner)));
  const reads = await Promise.all(
    run.agents.map(({ short }) => reportOf(ctx, stagedPathsOf(folder, short).report.lines, short)),
  );
  if (!sitting) return gateOver(reads, accepted.data, { failures: [], note: NOTHING_WRITTEN_YET });
  const apart = rowsApart(
    [...staged.values()].flat().map((row) => comparedOfStaged(row)),
    held.data,
  );
  return gateOver([...reads, ...(await storeReports(ctx, jsonRoot, run))], accepted.data, {
    failures: apart.map(({ owner, line }) => failing("rows-as-staged", owner, line)),
    note: null,
  });
};

/** The gate over every author's last run, or the first refusal. */
export const migrationGate: MigrationGate = async (
  ctx: Context,
  from: FilePath,
  run: MigrationGateRun,
): Promise<CommandResult<readonly MigrationGateLine[]>> => {
  const author = authorRefusal(ctx, run);
  if (author !== null) return author;
  const root = await findRoot(ctx, from);
  if (root === null)
    return failed(
      "ROOT_NOT_FOUND",
      message`no pnpm-workspace.yaml at or above ${value(from)}${lineBreak()}run it in the repo`,
    );
  const folder = run.stage ?? null;
  if (folder !== null) return stagedGate(ctx, { from, root, folder }, run);
  const unsafe = await guardRefusal(ctx, root, run.relay ?? DALBO_RELAY);
  if (unsafe !== null) return unsafe;
  const jsonRoot = await jsonRootAt(ctx, root);
  if (jsonRoot === null)
    return failed(
      "MIGRATION_GATE_FAILED",
      message`the store has no ${value("jsonl-fs")} part, so no report to read${lineBreak()}run the gate on the store the runs wrote to`,
    );
  const accepted = await acceptedOf(ctx, jsonRoot);
  if (!accepted.success) return accepted;
  return gateOver(
    await Promise.all(
      run.agents.map(({ short }) => reportOf(ctx, reportPathsOf(jsonRoot, short).lines, short)),
    ),
    accepted.data,
  );
};
