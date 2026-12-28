import { type Parser, parse } from "@optique/core";
import type { Context } from "#src/adapters/ports.ts";
import { type CliWord, commandLineSchema, splitWords } from "#src/cli/words.ts";
import { commandWords } from "#src/catalog/said.ts";
import { type CommandId, wordOf } from "#src/catalog/ids.ts";
import { ofRepo } from "#src/commands/factRows.ts";
import type { RepoId, DalboFacts, RowsRead, Agent } from "dalbo-facts";
import { pendingFileOf, rowsWaiting } from "#src/recording/pending.ts";
import { timeOf } from "#src/recording/row.ts";
import { isPlaceholder } from "#src/secrets/withheld.ts";
import type { Who } from "#src/sliks/agentAsked.ts";
import { type LookedFor, type Ran, sinceOf, type Told } from "#src/sliks/queries/since.ts";

/**
 * The looks `since` is worked out from (slice-012d, Design 6), at the mount: every run of the repo,
 * kept and pending both, and which agent each was a look for, read back through the command's own
 * words parser, as it ran.
 */

/** The repo's runs whose rows wait to be written, the pending file's and its drains', as a write sees them: read before the rows, since one leaves here for the store. */
export const runsWaiting = async (ctx: Context, repoId: RepoId): Promise<readonly Ran[]> => {
  const waiting = await rowsWaiting(ctx, pendingFileOf(ctx.env, repoId));
  return waiting
    .filter(({ fact }) => fact.repoId === repoId)
    .map(({ author, fact }) => ({ author, ran: fact }));
};

/** Every run of the repo: those kept, and those waiting. */
export const runsOf = (
  rows: RowsRead<DalboFacts, "commandRan">,
  waiting: readonly Ran[],
  repoId: RepoId,
): readonly Ran[] => [
  ...ofRepo(rows.list("commandRan"), repoId).map((row) => ({ author: row.author, ran: row })),
  ...waiting,
];

/** What `agent`'s look tells: from its last, up to when this run of it began. */
export const toldTo =
  (ctx: Context, runs: readonly Ran[]) =>
  (agent: Agent, lookedFor: LookedFor): Told => ({
    from: sinceOf(runs, agent, lookedFor),
    until: ctx.recording?.startedAt ?? timeOf(ctx.now()),
  });

/** The relay's word, given apart or inline (`--relay=…`). */
const RELAY = wordOf("relay");

/** A word that gave the relay withheld: its option inline, or the value after it. */
const relayWithheld = (word: CliWord, before: CliWord | undefined): boolean =>
  (word.startsWith(`${RELAY}=`) && isPlaceholder(word.slice(RELAY.length + 1))) ||
  (before === RELAY && isPlaceholder(word));

/**
 * The words as they read back: a relay kept withheld (slice-012a, A1) left out, since its brand
 * can't read the placeholder, and no look turns on which relay it synced with.
 */
const readable = (words: readonly CliWord[]): readonly CliWord[] =>
  words.filter(
    (word, at) =>
      !relayWithheld(word, words[at - 1]) &&
      !(word === RELAY && words.slice(at + 1, at + 2).some((next) => relayWithheld(next, word))),
  );

/**
 * A run of `command` as a look: the agent its words named, `--self` its author's own (a run whose
 * `--self` wasn't its author was refused, and isn't done); null for another command, words that
 * don't read back (POLL-10), or a run that `skips` (a `--check`).
 */
export const lookedForBy =
  <T extends { readonly who: Who }>(
    command: CommandId,
    words: Parser<"sync", T>,
    skips: (asked: T) => boolean = () => false,
  ): LookedFor =>
  ({ author, ran }): Agent | null => {
    if (String(ran.commandName) !== command) return null;
    const typed = splitWords(commandLineSchema.parse(ran.commandTyped));
    const named = commandWords(command).split(" ").length;
    if (typed === null || typed[0] !== "dalbo") return null;
    const read = parse(words, readable(typed.slice(1 + named)));
    if (!read.success || read.value.who === undefined || skips(read.value)) return null;
    return "agent" in read.value.who ? read.value.who.agent : author;
  };

/** A look by any of these: the first that says it was one. */
export const anyOf =
  (...looks: readonly LookedFor[]): LookedFor =>
  (run) =>
    looks.reduce<Agent | null>((found, look) => found ?? look(run), null);
