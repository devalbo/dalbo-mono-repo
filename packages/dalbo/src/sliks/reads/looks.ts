import { type Parser, parse } from "@optique/core";
import type { Context } from "../../adapters/ports.ts";
import { commandLineSchema, splitWords } from "../../cli/words.ts";
import { commandWords } from "../../catalog/said.ts";
import { type CommandId, wordOf } from "../../catalog/ids.ts";
import { ofRepo } from "../../commands/factRows.ts";
import type { RepoId } from "../../facts/storeWhere.ts";
import type { DalboFacts } from "../../facts/schema.ts";
import type { FactStore } from "../../facts/store.ts";
import type { Agent } from "../../facts/sliceSchema.ts";
import { pendingFileOf, rowsWaiting } from "../../recording/pending.ts";
import { isPlaceholder } from "../../secrets/withheld.ts";
import type { Who } from "../agentAsked.ts";
import type { LookedFor, Ran } from "../queries/since.ts";

/**
 * The looks `since` is worked out from (slice-012d, Design 6), at the mount: every run of the repo,
 * kept and pending both, and which agent each was a look for, read back through the command's own
 * words parser, as it ran.
 */

/** Every run of the repo: the store's `commandRan` rows, and the pending file's and its drains', as a write sees them. */
export const runsIn = async (
  ctx: Context,
  store: FactStore<DalboFacts>,
  repoId: RepoId,
): Promise<readonly Ran[]> => {
  const kept = ofRepo(await store.list("commandRan"), repoId).map((row) => ({
    author: row.author,
    ran: row,
  }));
  const pending = (await rowsWaiting(ctx, pendingFileOf(ctx.env, repoId)))
    .filter(({ fact }) => fact.repoId === repoId)
    .map(({ author, fact }) => ({ author, ran: fact }));
  return [...kept, ...pending];
};

/** The relay's word, given apart or inline (`--relay=…`). */
const RELAY = wordOf("relay");

/** A word that gave the relay withheld: its option inline, or the value after it. */
const relayWithheld = (word: string, before: string | undefined): boolean =>
  (word.startsWith(`${RELAY}=`) && isPlaceholder(word.slice(RELAY.length + 1))) ||
  (before === RELAY && isPlaceholder(word));

/**
 * The words as they read back: a relay kept withheld (slice-012a, A1) left out, since its brand
 * can't read the placeholder, and no look turns on which relay it synced with.
 */
const readable = (words: readonly string[]): readonly string[] =>
  words.filter(
    (word, at) =>
      !relayWithheld(word, words[at - 1]) &&
      !(word === RELAY && relayWithheld(words[at + 1] ?? "", word)),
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
