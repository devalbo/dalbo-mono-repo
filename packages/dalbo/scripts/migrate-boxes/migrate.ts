import { lineBreak, type Message, message, value } from "@optique/core/message";
import type { CommittedFile, Context, FilePath } from "../../src/adapters/ports.ts";
import { CommitUnknown } from "../../src/adapters/node/committedFiles.ts";
import { findRoot } from "../../src/commands/repoRoot.ts";
import {
  type CommandResult,
  type ErrorCode,
  failed,
  succeeded,
} from "../../src/commands/result.ts";
import { signAndMaybeWrite } from "../../src/commands/signing.ts";
import { DALBO_RELAY } from "../../src/facts/relayAddress.ts";
import type { AgentName } from "../../src/facts/kinds/brands.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { guardRefusal, jsonRootAt } from "./guard.ts";
import type { MigrateBoxes, MigrationReportLine, MigrationRun } from "./migrate.contract.ts";
import { boxesIn, MESSAGES_FOLDER, yearsOf } from "./rows/boxes.ts";
import { inboxRead } from "./rows/inbox.ts";
import { formsUnknown, messagesAt, numbersTwice, type RefusedLine } from "./rows/messages.ts";
import { reportLines } from "./rows/report.ts";
import {
  type ReportPaths,
  reportOrdered,
  reportPathsOf,
  reportWritten,
} from "./rows/reportFile.ts";
import { type RunMade, type RunRead, runMaking } from "./rows/write.ts";
import { stagedPathsOf } from "./stage/folder.ts";
import { stagedMade } from "./stage/run.ts";

/**
 * `migrateBoxes` (slice-012f's contract): the author's box, at a named commit read through `Code.filesAt`, into rows,
 * and its report's lines. Its refusals in the contract's order, each before anything is written: the author
 * (`CLANKER_REQUIRED`, `AGENT_NOT_YOU`), the guard (`MIGRATION_STORE_UNSAFE`), the commit (`COMMIT_UNKNOWN`), then,
 * over the whole run, `NUMBER_TWICE`, naming every line; what can't be mapped is `unmapped`, kept whole and never
 * guessed (answer 67), and a message the store holds otherwise `MESSAGE_DIFFERS` (answer 65). Then one write, and
 * the report in the contract's order, appended to `<JSON root>/sliks/migration/<author>.jsonl` with its page (answer 9);
 * a store with no `jsonl-fs` part has its report returned alone, no file written.
 */

type Result = CommandResult<readonly MigrationReportLine[]>;

const DEVALBO = "devalbo";

/** The author refused, or null: `DALBO_CLANKER` must be set, but for devalbo's run, and be the author (answer 4). */
export const authorRefusal = (
  ctx: Context,
  { author }: { readonly author: AgentName },
): CommandResult<never> | null => {
  const clanker = ctx.env.clanker;
  if (clanker === null) {
    return author === DEVALBO
      ? null
      : failed(
          "CLANKER_REQUIRED",
          message`a clanker's migration needs DALBO_CLANKER, and it isn't set${lineBreak()}start the session as yourself: DALBO_CLANKER=${author} DALBO_AUTHOR=${author} claude`,
        );
  }
  return String(clanker) === String(author)
    ? null
    : failed(
        "AGENT_NOT_YOU",
        message`${value(author)} isn't who's running this: DALBO_CLANKER is ${value(clanker)}${lineBreak()}a clanker migrates its own box: --author ${clanker}`,
      );
};

/** A refusal naming each line it's for. */
const linesRefused = (
  code: ErrorCode,
  what: Message,
  lines: readonly RefusedLine[],
): CommandResult<never> =>
  failed(code, [
    ...what,
    ...lines.flatMap(
      ({ path, line, why }) => message`${lineBreak()}${value(path)}: ${line} (${why})`,
    ),
    ...message`${lineBreak()}nothing was written: put the grammar or the box right, and run it again`,
  ]);

/** The run's reading refused, or null: a number in two files, over the whole box. */
const readRefusal = (run: RunRead, twice: readonly RefusedLine[]): CommandResult<never> | null =>
  twice.length > 0
    ? linesRefused(
        "NUMBER_TWICE",
        message`a number in two files of ${value(run.author)}'s box`,
        twice,
      )
    : null;

/** The files at the commit, or `COMMIT_UNKNOWN`. */
const filesAt = async (ctx: Context, root: FilePath, { commit }: MigrationRun) => {
  try {
    return succeeded(await ctx.code.filesAt(root, commit, MESSAGES_FOLDER));
  } catch (error) {
    if (!(error instanceof CommitUnknown)) throw error;
    return failed<never>(
      "COMMIT_UNKNOWN",
      message`no commit ${value(commit)} here${lineBreak()}name a commit of the records branch this repo has`,
    );
  }
};

/** What the files at the commit hold for this run, or the reading's first refusal. */
const runRead = (run: MigrationRun, files: readonly CommittedFile[]): CommandResult<RunRead> => {
  const boxes = boxesIn(files);
  const messages = messagesAt(boxes, yearsOf(boxes));
  const box = boxes.find(({ owner }) => String(owner) === String(run.author)) ?? null;
  const inbox = inboxRead(box?.inbox ?? null);
  const ownBox = box === null ? [] : [box];
  const read: RunRead = {
    author: run.author,
    box,
    messages,
    owners: new Set(boxes.map(({ owner }) => String(owner))),
    agents: new Set(run.agents.map(({ short }) => String(short))),
    lines: inbox.lines,
    unmapped: [...ownBox.flatMap((each) => formsUnknown(each, messages)), ...inbox.unplaced],
  };
  const refused = readRefusal(
    read,
    ownBox.flatMap((each) => numbersTwice(each)),
  );
  return refused ?? succeeded(read);
};

/** The run's rows written to the store, under its held write: what it made, or its refusal. */
const storeMade = async (
  ctx: Context,
  from: FilePath,
  run: MigrationRun,
  read: RunRead,
): Promise<CommandResult<RunMade>> => {
  const args = { author: agentSchema.parse(run.author), relay: run.relay };
  const written = await signAndMaybeWrite(ctx, from, args, runMaking(read));
  return written.success ? succeeded(written.data.extra) : written;
};

/** Where the report goes: beside the staged rows; else the JSON root's, or nowhere with no `jsonl-fs` part. */
const reportPathsFor = async (
  ctx: Context,
  root: FilePath,
  author: AgentName,
  stage: FilePath | null,
): Promise<ReportPaths | null> => {
  if (stage !== null) return stagedPathsOf(stage, author).report;
  const jsonRoot = await jsonRootAt(ctx, root);
  return jsonRoot === null ? null : reportPathsOf(jsonRoot, author);
};

/** The author's box into rows, at the commit; its report's lines, or the first refusal. */
export const migrateBoxes: MigrateBoxes = async (
  ctx: Context,
  from: FilePath,
  run: MigrationRun,
): Promise<Result> => {
  const author = authorRefusal(ctx, run);
  if (author !== null) return author;
  const root = await findRoot(ctx, from);
  if (root === null)
    return failed(
      "ROOT_NOT_FOUND",
      message`no pnpm-workspace.yaml at or above ${value(from)}${lineBreak()}run it in the repo`,
    );
  const stage = run.stage ?? null;
  const unsafe = stage === null ? await guardRefusal(ctx, root, run.relay ?? DALBO_RELAY) : null;
  if (unsafe !== null) return unsafe;
  const files = await filesAt(ctx, root, run);
  if (!files.success) return files;
  const read = runRead(run, files.data);
  if (!read.success) return read;
  const made =
    stage === null
      ? await storeMade(ctx, from, run, read.data)
      : await stagedMade(ctx, root, run, read.data, stage);
  if (!made.success) return made;
  const { box, messages } = read.data;
  const inbox = box?.inbox?.path ?? null;
  const { author: by, commit } = run;
  const at = made.data.at;
  const lines = reportOrdered(
    reportLines({ author: by, commit, at, box, messages, inbox }, made.data),
  );
  const paths = await reportPathsFor(ctx, root, by, stage);
  if (paths !== null)
    await reportWritten(ctx, paths, { kind: "run", author: by, commit, at }, lines);
  return succeeded(lines);
};
