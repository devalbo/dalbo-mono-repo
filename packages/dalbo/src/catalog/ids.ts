import { BUILT, CatalogInvalid } from "./catalog.ts";
import { type EVERY_COMMAND, OPTIONS } from "./options.ts";
import type { Catalog, CatalogCommand, CatalogOption } from "./schema.ts";

/**
 * The catalog's entries by id, typed by its data (slice-016a, R12): an id the data hasn't doesn't
 * compile, so the code names an option, an argument or a command only as the catalog has it.
 */

export type OptionId = (typeof OPTIONS)[number]["id"];
export type CommandId = (typeof BUILT)[number]["id"];

/** Every built command's arguments, as the data has them. */
type BuiltArgument = Extract<(typeof BUILT)[number], { arguments: unknown }>["arguments"][number];
export const ARGUMENTS = BUILT.flatMap((each): readonly BuiltArgument[] =>
  "arguments" in each ? each.arguments : [],
);
export type ArgumentId = BuiltArgument["id"];

/** The options command `C` takes: its own, and those every command takes. */
export type OptionOf<C extends CommandId> =
  | (Extract<(typeof BUILT)[number], { id: C }> extends {
      readonly options: readonly { readonly option: infer O }[];
    }
      ? O
      : never)
  | (typeof EVERY_COMMAND)[number];

/** The entry `id` among `entries`: thrown when there's none, which the ids' types rule out. */
export const entryIn = <E extends { readonly id: string }>(
  entries: readonly E[],
  id: string,
  what: string,
): E => {
  const entry = entries.find((each) => each.id === id);
  if (entry === undefined) throw new CatalogInvalid(`the catalog has no ${what} ${id}`);
  return entry;
};

/** `catalog`'s option `id`. */
export const optionIn = (catalog: Catalog, id: string): CatalogOption =>
  entryIn(catalog.options, id, "option");

/** `catalog`'s command `id`. */
export const commandIn = (catalog: Catalog, id: string): CatalogCommand =>
  entryIn(catalog.commands, id, "command");

/** Option `id`'s word, literal to the compiler: `--author`. */
export const wordOf = (id: OptionId): (typeof OPTIONS)[number]["word"] =>
  entryIn(OPTIONS, id, "option").word;
