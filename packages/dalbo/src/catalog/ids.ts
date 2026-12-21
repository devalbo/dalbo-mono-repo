import { BUILT, CatalogInvalid } from "./catalog.ts";
import { type EVERY_COMMAND, OPTIONS } from "./options.ts";
import type { Catalog, CatalogCommand, CatalogOption } from "./schema.ts";

/**
 * The catalog's entries by id, typed by its data (slice-016a, R12): an id the data hasn't doesn't
 * compile, so the code names an option, an argument or a command only as the catalog has it.
 */

export type OptionId = (typeof OPTIONS)[number]["id"];
export type CommandId = (typeof BUILT)[number]["id"];

/** A built command's argument, as the data has it. */
type BuiltArgument = Extract<(typeof BUILT)[number], { arguments: unknown }>["arguments"][number];

/**
 * The ids of the arguments command `C` takes: an argument is named by its command and its id, since
 * two commands' arguments may share an id and not their words (cl-rv1's finding 1 on slice-016a).
 */
export type ArgumentOf<C extends CommandId> =
  Extract<(typeof BUILT)[number], { id: C }> extends {
    readonly arguments: readonly { readonly id: infer I extends string }[];
  }
    ? I
    : never;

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

/** The line command `command` gives its option `id`: its use's own, or the option's. */
export const optionLineIn = (
  catalog: Catalog,
  command: string,
  id: string,
): CatalogOption["line"] => {
  const use = commandIn(catalog, command).options.find(({ option }) => option === id);
  if (use === undefined) throw new CatalogInvalid(`${command} takes no option ${id}`);
  return use.line ?? optionIn(catalog, id).line;
};

/** Command `command`'s argument `id`, its own, not another command's of the same id. */
export const argumentIn = (command: CommandId, id: string): BuiltArgument => {
  const entry = entryIn(BUILT, command, "command");
  const taken: readonly BuiltArgument[] = "arguments" in entry ? entry.arguments : [];
  return entryIn(taken, id, `argument of ${command}:`);
};

/** Option `id`'s word, literal to the compiler: `--author`. */
export const wordOf = (id: OptionId): (typeof OPTIONS)[number]["word"] =>
  entryIn(OPTIONS, id, "option").word;
