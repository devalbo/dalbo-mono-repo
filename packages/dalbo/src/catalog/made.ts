import type { Catalog } from "./schema.ts";

/** An argument's word as the usage shows it: its id in capitals, `slice` as `SLICE`. */
export const argumentWordOf = (id: string): string => id.toUpperCase();

/**
 * The words the code spells its parsers with, by id, as the catalog makes them (slice-016a, Design
 * 1): `words.ts` is these, written by `pnpm --filter dalbo schemas:generate`, and a test holds it to
 * them. Written out, they're literal to the compiler, as words read from the JSON can't be.
 */
export const wordsOf = (catalog: Catalog) => ({
  OPTION_WORD: Object.fromEntries(catalog.options.map(({ id, word }) => [id, word])),
  ARGUMENT_WORD: Object.fromEntries(
    [...new Set(catalog.commands.flatMap((command) => command.arguments.map(({ id }) => id)))]
      .toSorted()
      .map((id) => [id, argumentWordOf(id)]),
  ),
  COMMAND_WORD: Object.fromEntries(catalog.commands.map(({ id, word }) => [id, word])),
  GROUP_WORD: Object.fromEntries(catalog.groups.map(({ id, word }) => [id, word])),
});
