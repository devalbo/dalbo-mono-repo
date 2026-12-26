import { type MessageTerm, optionName } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { z } from "zod";
import type { cliWordSchema } from "#src/cli/words.ts";
import { CATALOG } from "./catalog.ts";
import { GROUPS } from "#src/catalog/commands/groups.ts";
import { type CommandId, commandIn, entryIn, type OptionId, type OptionOf, wordOf } from "./ids.ts";

/**
 * The commands and options dalbo names in what it prints, from the catalog (slice-016a, Design 4):
 * a suggestion names its command and options by id, so it can't name an option its command hasn't,
 * and every word in it is the catalog's.
 */

/** How dalbo is run in a suggestion: through the repo's pnpm. */
const PROGRAM = "pnpm dalbo";

/** A word of a command line as it's given, a slice's id or an agent's among them. */
type WordGiven = z.input<typeof cliWordSchema>;

/** A part of a suggestion after its command: a value as given, or an option of command `C` with its value. */
export type Part<C extends CommandId> = WordGiven | readonly [OptionOf<C> & OptionId, WordGiven];

/** The author's option as a suggestion ends with it, `asMeOf`'s, only for a command taking `--author`. */
type AsMeFor<C extends CommandId> = "author" extends OptionOf<C> ? WordGiven : never;

/** Command `id`'s words as typed: its group's word, then its own. */
export const commandWords = (id: CommandId): ShownWords => {
  const { group, word } = commandIn(CATALOG, id);
  return shownWords(
    group === undefined ? word : `${entryIn(CATALOG.groups, group, "group").word} ${word}`,
  );
};

/** Group `id`'s word: `slice`. */
export const groupWords = (id: (typeof GROUPS)[number]["id"]): ShownWords =>
  shownWords(entryIn(GROUPS, id, "group").word);

const partWords = (part: WordGiven | readonly [OptionId, WordGiven]): readonly WordGiven[] =>
  typeof part === "string" ? [part] : [wordOf(part[0]), part[1]];

/**
 * A command dalbo suggests, as it's typed: `pnpm dalbo slice set slice-012 --state merged`, then the
 * author's option when one was given (`asMeOf`).
 */
export const suggested = <C extends CommandId>(
  id: C,
  parts: readonly Part<C>[] = [],
  asMe: AsMeFor<C> | "" = "",
): ShownWords =>
  shownWords(
    [PROGRAM, commandWords(id), ...parts.flatMap((part) => partWords(part))].join(" ") + asMe,
  );

/** Option `id` as a message names it: `--owner`. */
export const optionNamed = (id: OptionId): MessageTerm => optionName(wordOf(id));

/** A slice's name, asked for in a suggestion: `--name "<name>"`. */
export const NAME_ASKED = ["name", '"<name>"'] as const satisfies Part<"slice add">;
