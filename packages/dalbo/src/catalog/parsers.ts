import {
  command,
  flag,
  type HiddenVisibility,
  optional,
  type Parser,
  type NonEmptyString,
} from "@optique/core";
import { lineBreak, type Message, text } from "@optique/core/message";
import type { z } from "zod";
import { argument, option, value } from "#src/cli/args.ts";
import { type CommandName, commandNameSchema } from "dalbo-facts";
import { safe, withheld } from "#src/recording/marks.ts";
import { CATALOG, CatalogInvalid } from "./catalog.ts";
import {
  argumentIn,
  type ArgumentOf,
  type CommandId,
  commandIn,
  entryIn,
  type OptionId,
  optionIn,
  optionLineIn,
} from "./ids.ts";
import { GROUPS } from "#src/catalog/commands/groups.ts";
import { OPTIONS } from "./options.ts";
import type { Catalog, CatalogInput } from "./schema.ts";

/**
 * Each parser's words, help and mark from the catalog's entry (slice-016a, Designs 2 and 3, R12):
 * the code names an entry by its id, typed by the catalog's data, and gives what types the body,
 * the value's schema and its placeholder, and whether it may be left out.
 */

/** `parser` marked as `catalog` marks its option `id`: safe, or withheld with its kind of secret. */
export const markedIn =
  (catalog: Catalog) =>
  <P extends Parser>(id: OptionId, parser: P): P => {
    const { mark, secret, word } = optionIn(catalog, id);
    if (mark === "safe") return safe(parser);
    if (secret === undefined)
      throw new CatalogInvalid(`${word} is withheld: name its kind of secret`);
    return withheld(secret)(parser);
  };

const marked = markedIn(CATALOG);

/**
 * Where option `id` is shown (Design 6): nowhere, when it's taken only to refuse it; on its own
 * page and not in each usage line, when every command takes it (`dalbo help` names those once).
 */
const hiddenOf = (id: OptionId): HiddenVisibility => {
  if (optionIn(CATALOG, id).hidden) return true;
  return CATALOG.everyCommand.some((each) => each === id) ? "usage" : false;
};

/** A line as the catalog's entries write it. */
type CatalogLine = CatalogInput["commands"][number]["line"];

/** A catalog line as Optique's help shows it. */
const helpOf = (line: CatalogLine): Message => [text(line)];

/** Option `id` with a value read through `schema`, needed, its help `line`. */
const optionLined = <S extends z.ZodType>(
  id: OptionId,
  line: CatalogLine,
  schema: S,
  metavar: NonEmptyString,
  placeholder: NoInfer<z.output<S>>,
) =>
  marked(
    id,
    option(
      entryIn(OPTIONS, id, "option").word,
      value(schema, metavar, placeholder),
      helpOf(line),
      hiddenOf(id),
    ),
  );

/** Option `id` with a value read through `schema`, needed. */
export const optionOf = <S extends z.ZodType>(
  id: OptionId,
  schema: S,
  metavar: NonEmptyString,
  placeholder: NoInfer<z.output<S>>,
) => optionLined(id, optionIn(CATALOG, id).line, schema, metavar, placeholder);

/** Option `id` as command `taker` takes it: the line its use gives, where it gives one. */
export const optionAsOf = <S extends z.ZodType>(
  taker: CommandId,
  id: OptionId,
  schema: S,
  metavar: NonEmptyString,
  placeholder: NoInfer<z.output<S>>,
) => optionLined(id, optionLineIn(CATALOG, taker, id), schema, metavar, placeholder);

/** Option `id` with a value, given or not. */
export const valuedOf = <S extends z.ZodType>(
  id: OptionId,
  schema: S,
  metavar: NonEmptyString,
  placeholder: NoInfer<z.output<S>>,
) => optional(optionOf(id, schema, metavar, placeholder));

const flagLined = (id: OptionId, line: ReturnType<typeof optionLineIn>) =>
  marked(
    id,
    flag(entryIn(OPTIONS, id, "option").word, {
      description: helpOf(line),
      hidden: hiddenOf(id),
    }),
  );

/** Option `id` with no value: given or not. */
export const flagOf = (id: OptionId) => flagLined(id, optionIn(CATALOG, id).line);

/** Flag `id` as command `taker` takes it: the line its use gives, where it gives one. */
export const flagAsOf = (taker: CommandId, id: OptionId): ReturnType<typeof flagOf> =>
  flagLined(id, optionLineIn(CATALOG, taker, id));

/**
 * Command `ofCommand`'s argument `id`, its word and help that command's entry's: an argument is never
 * withheld (Design 8).
 */
export const argumentOf = <C extends CommandId, S extends z.ZodType>(
  ofCommand: C,
  id: ArgumentOf<C>,
  schema: S,
  placeholder: NoInfer<z.output<S>>,
) => {
  const { word, line } = argumentIn(ofCommand, id);
  return safe(argument(value(schema, word, placeholder), { description: helpOf(line) }));
};

/** Command `id`'s name, as dalbo keeps it. */
export const nameOf = (id: CommandId): CommandName => commandNameSchema.parse(id);

/** A command's longer words, under its options on its page: what its usage line can't say (Design 6). */
const footerOf = (more: readonly CatalogLine[]): { readonly footer?: Message } =>
  more.length === 0 ? {} : { footer: more.flatMap((each) => [lineBreak(), text(each)]).slice(1) };

/** Command `id` in its group, read by its word, with its line as its help and its longer words under it. */
export const commandOf = <T>(id: CommandId, parser: Parser<"sync", T>) => {
  const { word, line, more } = commandIn(CATALOG, id);
  return command(word, parser, { description: helpOf(line), ...footerOf(more) });
};

/**
 * Group `id`, `slice` or `facts`, read by its word, its commands under it, with its line as its help;
 * a group with a command of its own (slice-012e) gives that command's line and longer words under it.
 */
export const groupOf = <T>(id: (typeof GROUPS)[number]["id"], parser: Parser<"sync", T>) => {
  const { word, line } = entryIn(GROUPS, id, "group");
  const { own } = entryIn(CATALOG.groups, id, "group");
  const ownWords =
    own === undefined ? [] : [commandIn(CATALOG, own).line, ...commandIn(CATALOG, own).more];
  return command(word, parser, { description: helpOf(line), ...footerOf(ownWords) });
};
