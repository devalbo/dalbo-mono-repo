import type { InferValue } from "@optique/core";
import { or, object } from "@optique/core/constructs";
import { message } from "@optique/core/message";
import { optional } from "@optique/core/modifiers";
import { parse } from "@optique/core/parser";
import { flag } from "@optique/core/primitives";
import { shownWords } from "dalbo-brands";
import { type Context, type FilePath, filePathSchema } from "../../src/adapters/ports.ts";
import { option, PASSED, sayUnread, settle, value } from "../../src/cli/args.ts";
import { type CliWord, cliWordSchema, usageSchema } from "../../src/cli/words.ts";
import { findRoot } from "../../src/commands/repoRoot.ts";
import {
  type AgentName,
  agentNameSchema,
  commandNameSchema,
  commitSchema,
} from "../../src/facts/kinds/brands.ts";
import { DALBO_RELAY, relayAddressSchema } from "../../src/facts/relayAddress.ts";
import type { Ran } from "../../src/recording/row.ts";
import { runRecorded } from "../../src/recording/run.ts";
import { migrationGate } from "./gate.ts";
import { jsonRootAt } from "./guard.ts";
import { type MigrationReportLine, migrationAgentSchema } from "./migrate.contract.ts";
import { migrateBoxes } from "./migrate.ts";
import { reportPathsOf } from "./rows/reportFile.ts";
import { stagedPathsOf } from "./stage/folder.ts";

/**
 * The script's words (slice-012f, part 10; answers 28, 34, 58): a run, `--commit <hash> --author <agent>`, or the gate,
 * `--gate --author <agent>`, each with `--relay <address>` for the guard's probe. Recorded as a command's run is,
 * `scripts migrate-boxes` (answer 63), its words as typed, `node packages/dalbo/scripts/migrate-boxes/bin.ts …` (answer 60, Q11); a run prints a line a box, then where its report went; the gate, a line a condition held.
 * `bin.ts` is the wiring alone.
 */

/** The script as typed from the repo's root: what its run's words are recorded after (answer 60, Q11). */
const BIN = "packages/dalbo/scripts/migrate-boxes/bin.ts";

export const USAGE = usageSchema.parse(
  [
    `Usage: node ${BIN} --commit <hash> --author <agent> [--stage <folder>] [--relay <address>]`,
    `       node ${BIN} --gate --author <agent> [--stage <folder>] [--relay <address>]`,
  ].join("\n"),
);

const NAME = commandNameSchema.parse("scripts migrate-boxes");

const author = option(
  "--author",
  value(agentNameSchema, "AGENT", agentNameSchema.parse("devalbo")),
  message`whose box it migrates, or who runs the gate: DALBO_CLANKER's, or devalbo`,
);
const relay = optional(
  option(
    "--relay",
    value(relayAddressSchema, "ADDRESS", DALBO_RELAY),
    message`the relay the guard probes; DALBO_RELAY's when left out`,
  ),
);

const stage = optional(
  option(
    "--stage",
    value(filePathSchema, "FOLDER", filePathSchema.parse("staged")),
    message`a staging: the run's rows to a folder, no store written; the gate over that folder (answer 68)`,
  ),
);

const PARSER = or(
  object({ gate: flag("--gate"), author, stage, relay }),
  object({
    commit: option(
      "--commit",
      value(commitSchema, "COMMIT", commitSchema.parse("0".repeat(40))),
      message`the records commit the boxes are read at`,
    ),
    author,
    stage,
    relay,
  }),
);

/** A run's counts, a line a box. */
const countsSaid = (lines: readonly MigrationReportLine[]): readonly string[] =>
  lines.flatMap((line) =>
    line.kind === "counts"
      ? [
          `${line.box}: files ${String(line.files)}, rows ${String(line.rows)}, written ${String(line.written)}, listed ${String(line.listed)}, relations named ${String(line.relationsNamed)}, relation rows ${String(line.relationRows)}, waiting ${String(line.waiting)}, inbox lines ${String(line.inboxLines)}, lines seen ${String(line.linesSeen)}, seens ${String(line.seens)}`,
        ]
      : [],
  );

/** The staged folder, from `cwd` where it's relative; none where none was given. */
const folderOf = (cwd: FilePath, given: FilePath | undefined): FilePath | null => {
  if (given === undefined) return null;
  return given.startsWith("/") ? given : filePathSchema.parse(`${cwd}/${given}`);
};

/** Where a staged run's rows and report went. */
const stagedSaid = (folder: FilePath, who: AgentName): readonly string[] => {
  const { rows, report } = stagedPathsOf(folder, who);
  return [`rows: ${rows}`, `report: ${report.lines}, its page ${report.page}`];
};

/** Where a run's report went from `cwd`, or that it went nowhere: no repo, or no `jsonl-fs` part. */
export const reportSaid = async (ctx: Context, cwd: FilePath, who: AgentName): Promise<string> => {
  const root = await findRoot(ctx, cwd);
  const jsonRoot = root === null ? null : await jsonRootAt(ctx, root);
  if (jsonRoot === null) return "report: not written, the store has no jsonl-fs part";
  const { lines, page } = reportPathsOf(jsonRoot, who);
  return `report: ${lines}, its page ${page}`;
};

type Asked = InferValue<typeof PARSER>;

/** The run or the gate, asked; its exit code. */
const ranAsked = async (
  ctx: Context,
  asked: Asked,
  cwd: FilePath,
  agentsAt: FilePath,
): Promise<number> => {
  const agents = migrationAgentSchema.array().parse(JSON.parse(await ctx.files.readText(agentsAt)));
  const relayGiven = asked.relay ?? null;
  const folder = folderOf(cwd, asked.stage);
  if ("gate" in asked) {
    const gateRun = { author: asked.author, agents, relay: relayGiven, stage: folder };
    const held = await migrationGate(ctx, cwd, gateRun);
    return settle(ctx, held, (lines) => {
      for (const line of lines) {
        // a held line's note, where it has one: none, else
        const { note } = { note: "", ...line };
        ctx.print(shownWords(`held: ${line.condition}${note === "" ? "" : `, ${note}`}`));
      }
      return PASSED;
    });
  }
  const run = {
    author: asked.author,
    commit: asked.commit,
    agents,
    relay: relayGiven,
    stage: folder,
  };
  const report = await migrateBoxes(ctx, cwd, run);
  const where =
    folder === null
      ? [report.success ? await reportSaid(ctx, cwd, asked.author) : ""]
      : stagedSaid(folder, asked.author);
  return settle(ctx, report, (lines) => {
    for (const line of [...countsSaid(lines), ...where]) ctx.print(shownWords(line));
    return PASSED;
  });
};

/** The script's words read, run and recorded: its exit code. `agentsAt` is `agents.json`'s path. */
export const migrationCli = (
  ctx: Context,
  argv: readonly string[],
  cwd: FilePath,
  agentsAt: FilePath,
): Promise<number> => {
  const words: readonly CliWord[] = [BIN, ...argv].map((word) => cliWordSchema.parse(word));
  const parsed = parse(PARSER, argv);
  const ran: Ran = {
    name: NAME,
    options: null,
    read: parsed.success,
    words,
    usage: USAGE,
    why: null,
    program: "node",
    inRun: ctx.inRun ?? null,
  };
  if (!parsed.success)
    return runRecorded(ctx, cwd, ran, null, (inner) => {
      sayUnread(inner, parsed.error, USAGE);
      return Promise.resolve(2);
    });
  return runRecorded(ctx, cwd, ran, parsed.value, (inner, asked) =>
    ranAsked(inner, asked, cwd, agentsAt),
  );
};
