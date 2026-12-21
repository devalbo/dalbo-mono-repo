import { lineBreak, message, value } from "@optique/core/message";
import { z } from "zod";
import type { Context, FilePath } from "../../src/adapters/ports.ts";
import { findRoot } from "../../src/commands/repoRoot.ts";
import { type CommandResult, failed, succeeded } from "../../src/commands/result.ts";
import { DALBO_RELAY, type RelayAddress } from "../../src/facts/relayAddress.ts";
import { guardRefusal, jsonRootAt } from "./guard.ts";
import type { AgentName } from "../../src/facts/kinds/brands.ts";
import type { JsonRoot } from "../../src/facts/json/jsonFiles.ts";
import {
  MIGRATION_GATE_CONDITIONS,
  type MigrationAgent,
  type MigrationGateLine,
  type MigrationReportLine,
  migrationReportLineSchema,
  reportedLineSchema,
} from "./migrate.contract.ts";
import { authorRefusal } from "./migrate.ts";
import { reportPathsOf } from "./rows/reportFile.ts";

/**
 * `migrateBoxes --gate` (slice-012f's answers 34, 37): every author's report read, each author's last run, and the
 * six conditions held or not: a line each held, or `MIGRATION_GATE_FAILED` naming each author and line that fails.
 * It writes nothing. Refused as the run is, before anything is read: the author, the root, the guard.
 */

type Line = MigrationReportLine;
type Condition = (typeof MIGRATION_GATE_CONDITIONS)[number];
type Failed = Extract<MigrationGateLine, { readonly held: false }>;

/** What the gate is given: who runs it, the authors whose reports it reads, the relay its guard probes. */
export interface GateRun {
  readonly author: AgentName;
  readonly agents: readonly MigrationAgent[];
  readonly relay: RelayAddress | null;
}

/** An author's report as read: its last run's lines, and those that don't read as the contract's. */
interface Read {
  readonly author: AgentName;
  readonly last: readonly Line[];
  readonly unread: readonly string[];
}

const kindOf = z.object({ kind: z.string() });

const failing = (condition: Condition, author: AgentName, line: string): Failed => ({
  held: false,
  condition,
  author,
  line: reportedLineSchema.parse(line),
});

/** An author's report, or the failure saying it isn't there. */
const reportOf = async (
  ctx: Context,
  root: JsonRoot,
  author: AgentName,
): Promise<Read | Failed> => {
  const { lines: path } = reportPathsOf(root, author);
  if (!(await ctx.files.exists(path)))
    return failing("every-author-reported", author, `no report at ${path}`);
  const raw = (await ctx.files.readText(path)).split("\n").filter((line) => line !== "");
  const lines: Line[] = [];
  const unread: string[] = [];
  for (const text of raw) {
    const parsed = migrationReportLineSchema.safeParse(JSON.parse(text));
    if (parsed.success) lines.push(parsed.data);
    else unread.push(text);
  }
  const start = lines.findLastIndex((line) => line.kind === "run");
  return { author, last: lines.slice(Math.max(start, 0)), unread };
};

const listedOf = (lines: readonly Line[], whys: readonly string[]) =>
  lines.flatMap((line) => (line.kind === "listed" && whys.includes(line.why) ? [line] : []));

/** Answer 10's identities over a counts line, from the run's own lines; the inbox's as far as the report says it. */
const countsHeld = (last: readonly Line[]): boolean =>
  last.every((counts) => {
    if (counts.kind !== "counts") return true;
    const files = listedOf(last, ["header-unread", "not-a-message"]).length;
    const named = listedOf(last, ["target-not-found", "no-box-here"]).filter(
      ({ path }) => !path.endsWith("/inbox.md"),
    );
    const fates = listedOf(last, ["not-to-me", "reads-nothing", "no-box-here", "target-not-found"]);
    const inboxListed = new Set(
      fates.filter(({ path }) => path.endsWith("/inbox.md")).map(({ line }) => line),
    ).size;
    return (
      counts.files === counts.rows + files &&
      counts.relationsNamed === counts.relationRows + named.length + counts.waiting &&
      counts.inboxLines - counts.linesSeen <= inboxListed
    );
  });

const said = (line: Line): string => JSON.stringify(line);

/** Each condition's failures over one author's report. */
const failuresOf = (
  { author, last, unread }: Read,
  commit: string | undefined,
): readonly Failed[] => {
  const [run] = last;
  return [
    ...unread.map((text) =>
      failing(
        kindOf.safeParse(JSON.parse(text)).data?.kind === "difference"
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
  ];
};

/** The gate's answer over the reports read: the conditions held, or the failures. */
export const gateOver = (
  reads: readonly (Read | Failed)[],
): CommandResult<readonly MigrationGateLine[]> => {
  const read = reads.flatMap((each) => ("last" in each ? [each] : []));
  const [first] = read.flatMap(({ last }) =>
    last.flatMap((line) => (line.kind === "run" ? [line.commit] : [])),
  );
  const failures = [
    ...reads.flatMap((each) => ("last" in each ? [] : [each])),
    ...read.flatMap((each) => failuresOf(each, first)),
  ];
  if (failures.length === 0)
    return succeeded(MIGRATION_GATE_CONDITIONS.map((condition) => ({ held: true, condition })));
  return failed("MIGRATION_GATE_FAILED", [
    ...message`the gate doesn't hold: ${value(String(failures.length))} line(s) fail`,
    ...failures.flatMap(
      ({ condition, author, line }) =>
        message`${lineBreak()}${condition}: ${value(author)}: ${line}`,
    ),
  ]);
};

/** The gate over every author's last run, or the first refusal. */
export const migrationGate = async (
  ctx: Context,
  from: FilePath,
  run: GateRun,
): Promise<CommandResult<readonly MigrationGateLine[]>> => {
  const author = authorRefusal(ctx, run);
  if (author !== null) return author;
  const root = await findRoot(ctx, from);
  if (root === null)
    return failed(
      "ROOT_NOT_FOUND",
      message`no pnpm-workspace.yaml at or above ${value(from)}${lineBreak()}run it in the repo`,
    );
  const unsafe = await guardRefusal(ctx, root, run.relay ?? DALBO_RELAY);
  if (unsafe !== null) return unsafe;
  const jsonRoot = await jsonRootAt(ctx, root);
  if (jsonRoot === null)
    return failed(
      "MIGRATION_GATE_FAILED",
      message`the store has no ${value("jsonl-fs")} part, so no report to read${lineBreak()}run the gate on the store the runs wrote to`,
    );
  return gateOver(await Promise.all(run.agents.map(({ short }) => reportOf(ctx, jsonRoot, short))));
};
