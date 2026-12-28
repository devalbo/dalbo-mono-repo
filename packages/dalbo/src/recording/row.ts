import type { Parser } from "@optique/core";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { ErrorCode } from "#src/commands/result.ts";
import type { CliWord, Usage } from "#src/cli/words.ts";
import {
  type BecauseFreeText,
  becauseFreeTextSchema,
  type CommandFreeText,
  commandFreeTextSchema,
  type CommandName,
  durationMsSchema,
  mostOf,
  type RunId,
  refusalCodeSchema,
  type Timestamp,
  timestampSchema,
  type commandOutcomeSchema,
  type FactOf,
  type DalboFacts,
  type RepoId,
} from "dalbo-facts";
import type { Conditions } from "./conditions.ts";
import type { KeptOutput } from "./output.ts";
import type { Reading } from "./reader.ts";
import { scrubLine, scrubText, WITHHELD } from "./scrub.ts";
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

const clockMsSchema = counted("a time by the clock, in its milliseconds", z.number());
type ClockMs = Inferred<typeof clockMsSchema>;

/** When a run started and when its row is made. */
export interface Times {
  readonly startedAt: ClockMs;
  readonly at: ClockMs;
}

/** How a run's words are read: its name's words, its options, and whether Optique read them. */
const readingOf = (ran: Ran): Reading => ({
  named: ran.name === null ? 0 : ran.name.split(" ").length,
  options: ran.options?.usage ?? null,
  read: ran.read,
});

/**
 * A line kept as a row's, never cut (slice-012a, A4): as it is within the brand's most; one a scrub
 * took past it, though it came in within it, as A2 keeps the words, not read; and should that be past
 * it too, its program and name, the rest `<withheld>`.
 */
const kept = (line: CommandLine, ran: Ran): CommandFreeText => {
  const most = mostOf(commandFreeTextSchema);
  if (line.length <= most) return commandFreeTextSchema.parse(line);
  const unread = typedOf(ran.words, ran.program, { ...readingOf(ran), read: false });
  if (unread.length <= most) return commandFreeTextSchema.parse(unread);
  return commandFreeTextSchema.parse(
    [ran.program, ...(ran.name === null ? [] : [ran.name]), WITHHELD].join(" "),
  );
};

/** Why it was run, scrubbed first, then cut to the field's 4,000, since a secret's words can be longer than it. */
const becauseOf = (because: BecauseFreeText | null): BecauseFreeText | null =>
  because === null ? null : becauseFreeTextSchema.parse(scrubText(because).slice(0, 4000));

/**
 * A row written the old way, waiting in the pending file in no store yet, scrubbed as it's drained
 * (slice-012a, Design 4): its line, what it resolved to and why it was run, each cut after.
 */
/**
 * A kept line judged again at the drain: one cut at 8,000 inside a quote, as this dalbo cuts a long
 * line, is closed first, so it's judged as its command rather than put as `<withheld>` whole;
 * then cut again (cl-rv1's V1, run over the build).
 */
const drained = (line: CommandFreeText): CommandFreeText => {
  const closed = splitWords(commandLineSchema.parse(line)) === null ? `${line}"` : line;
  // An older dalbo's row, cut at 8,000 then, drains as it is: cut again should its scrub lengthen it.
  return commandFreeTextSchema.parse(
    scrubLine(commandLineSchema.parse(closed)).slice(0, mostOf(commandFreeTextSchema)),
  );
};

export const scrubbedRow = (
  fact: FactOf<DalboFacts, "commandRan">,
): FactOf<DalboFacts, "commandRan"> => ({
  ...fact,
  commandTyped: drained(fact.commandTyped),
  resolvedToCommand: fact.resolvedToCommand === null ? null : drained(fact.resolvedToCommand),
  invokedBecause: becauseOf(fact.invokedBecause),
});

export const timeOf = (ms: ClockMs): Timestamp => timestampSchema.parse(new Date(ms).toISOString());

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
  commandTyped: kept(typedOf(ran.words, ran.program, readingOf(ran)), ran),
  resolvedToCommand:
    !ran.read || ran.name === null || ran.options === null
      ? null
      : kept(resolvedOf(ran.name, ran.words.slice(ran.name.split(" ").length), ran.options), ran),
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
