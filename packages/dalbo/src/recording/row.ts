import type { Parser } from "@optique/core";
import type { z } from "zod";
import type { ErrorCode } from "../commands/result.ts";
import type { CliWord, Usage } from "../cli/words.ts";
import {
  type BecauseFreeText,
  becauseFreeTextSchema,
  type CommandFreeText,
  commandFreeTextSchema,
  type CommandName,
  durationMsSchema,
  type RunId,
  refusalCodeSchema,
  timestampSchema,
} from "../facts/kinds/brands.ts";
import type { commandOutcomeSchema } from "../facts/kinds/lists.ts";
import type { FactOf, DalboFacts } from "../facts/schema.ts";
import type { RepoId } from "../facts/storeWhere.ts";
import type { Conditions } from "./conditions.ts";
import type { KeptOutput } from "./output.ts";
import type { Reading } from "./reader.ts";
import { scrubLine, scrubText } from "./scrub.ts";
import {
  type CommandLine,
  commandLineSchema,
  type Program,
  resolvedOf,
  splitWords,
  typedOf,
} from "./typed.ts";
import type { Why } from "./why.ts";

/**
 * A command as it was run: its name and its options' parser, or neither, for words that name no
 * command (chosen 5 and 6); whether Optique read them (slice-012b, Design 1); the words it was given; the four of `WHY`, or none when
 * its words weren't read; the program, git for a block's git line; and the block it ran in.
 */
export interface Ran {
  readonly name: CommandName | null;
  readonly options: Parser | null;
  /** Whether Optique read its words: false for words it refused, named or not. */
  readonly read: boolean;
  /** Every word after `dalbo`, the command's own first. */
  readonly words: readonly CliWord[];
  /** The usage `help` prints: the catalog the row names. */
  readonly usage: Usage;
  readonly why: Why | null;
  readonly program: Program;
  readonly inRun: RunId | null;
}

/** How a run ended (Design 2): its outcome, and the refusal's code when it was refused. */
export interface Ending {
  readonly outcome: z.output<typeof commandOutcomeSchema>;
  readonly refusalCode: ErrorCode | null;
}

/** When a run started and when its row is made, in the clock's milliseconds. */
export interface Times {
  readonly startedAt: number;
  readonly at: number;
}

/** How a run's words are read: its name's words, its options, and whether Optique read them. */
const readingOf = (ran: Ran): Reading => ({
  named: ran.name === null ? 0 : ran.name.split(" ").length,
  options: ran.options?.usage ?? null,
  read: ran.read,
});

/** Text kept as a row's: cut to the field's 8,000 characters, so a long line is never refused. */
const kept = (line: CommandLine): CommandFreeText =>
  commandFreeTextSchema.parse(line.slice(0, 8000));

/** Why it was run, scrubbed first, then cut to the field's 4,000, since a secret's words can be longer than it. */
const becauseOf = (because: BecauseFreeText | null): BecauseFreeText | null =>
  because === null ? null : becauseFreeTextSchema.parse(scrubText(because).slice(0, 4000));

/**
 * A row written the old way, waiting in the pending file in no store yet, scrubbed as it's drained
 * (slice-012a, Design 4): its line, what it resolved to and why it was run, each cut after.
 */
/**
 * A kept line judged again at the drain: one cut at 8,000 inside a quote, as this dalbo cuts a long
 * line, is closed first, so it's judged as its command rather than put as `***redacted***` whole;
 * then cut again (cl-rv1's V1, run over the build).
 */
const drained = (line: string): CommandFreeText => {
  const closed = splitWords(commandLineSchema.parse(line)) === null ? `${line}"` : line;
  return kept(scrubLine(commandLineSchema.parse(closed)));
};

export const scrubbedRow = (
  fact: FactOf<DalboFacts, "commandRan">,
): FactOf<DalboFacts, "commandRan"> => ({
  ...fact,
  commandTyped: drained(fact.commandTyped),
  resolvedToCommand: fact.resolvedToCommand === null ? null : drained(fact.resolvedToCommand),
  invokedBecause: becauseOf(fact.invokedBecause),
});

const timeOf = (ms: number) => timestampSchema.parse(new Date(ms).toISOString());

/** The run's `commandRan` (`data/commands-run.md`): every field filled, or none, as the row says. */
export const commandRow = (
  ran: Ran,
  ending: Ending,
  times: Times,
  repoId: RepoId,
  conditions: Conditions,
  output: KeptOutput | null = null,
): FactOf<DalboFacts, "commandRan"> => ({
  type: "commandRan",
  repoId,
  atTime: timeOf(times.at),
  commandName: ran.name,
  commandTyped: kept(typedOf(ran.words, ran.program, readingOf(ran))),
  resolvedToCommand:
    !ran.read || ran.name === null || ran.options === null
      ? null
      : kept(resolvedOf(ran.name, ran.words.slice(ran.name.split(" ").length), ran.options)),
  catalogBlob: conditions.catalogBlob,
  inRunId: ran.inRun,
  askedByAgent: ran.why?.askedBy ?? null,
  handledBy: "dalbo",
  commandOutcome: ending.outcome,
  refusalCode:
    ending.outcome === "refused" && ending.refusalCode !== null
      ? refusalCodeSchema.parse(ending.refusalCode)
      : null,
  durationMs: durationMsSchema.parse(Math.max(0, Math.round(times.at - times.startedAt))),
  startedAt: timeOf(times.startedAt),
  promptedBySlikId: ran.why?.promptedBy ?? null,
  invokedBecause: becauseOf(ran.why?.because ?? null),
  dalboVersion: conditions.dalboVersion,
  modelName: null,
  machineName: conditions.machineName,
  tokensIn: null,
  tokensCacheWritten: null,
  tokensCacheRead: null,
  tokensOut: null,
  outputLocation: output?.location ?? null,
  outputBlob: output?.blob ?? null,
});
