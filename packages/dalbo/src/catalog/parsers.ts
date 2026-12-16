import { command, flag, optional, type Parser } from "@optique/core";
import type { NonEmptyString } from "@optique/core";
import { type Message, text } from "@optique/core/message";
import type { z } from "zod";
import { argument, option, value } from "../cli/args.ts";
import { type CommandName, commandNameSchema } from "../facts/kinds/brands.ts";
import { safe, withheld } from "../recording/marks.ts";
import { BUILT, CATALOG, CatalogInvalid } from "./catalog.ts";
import { OPTIONS } from "./options.ts";
import type { Catalog, CatalogCommand, CatalogOption } from "./schema.ts";

/**
 * Each parser's words, help and mark from the catalog's entry (slice-016a, Designs 2 and 3, R12):
 * the code names an entry by its id, typed by the catalog's data, and gives what types the body,
 * the value's schema and its placeholder, and whether it may be left out.
 */

type OptionId = (typeof OPTIONS)[number]["id"];
type CommandId = (typeof BUILT)[number]["id"];

/** Every built command's arguments, as the data has them. */
type BuiltArgument = Extract<(typeof BUILT)[number], { arguments: unknown }>["arguments"][number];
const ARGUMENTS = BUILT.flatMap((each): readonly BuiltArgument[] =>
  "arguments" in each ? each.arguments : [],
);
type ArgumentId = BuiltArgument["id"];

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

/** `parser` marked as `catalog` marks its option `id`: safe, or withheld with its kind of secret. */
export const markedIn =
  (catalog: Catalog) =>
  <P extends Parser>(id: string, parser: P): P => {
    const { mark, secret, word } = optionIn(catalog, id);
    if (mark === "safe") return safe(parser);
    if (secret === undefined)
      throw new CatalogInvalid(`${word} is withheld: name its kind of secret`);
    return withheld(secret)(parser);
  };

const marked = markedIn(CATALOG);

/** A catalog line as Optique's help shows it. */
const helpOf = (line: string): Message => [text(line)];

/** Option `id` with a value read through `schema`, needed. */
export const optionOf = <S extends z.ZodType>(
  id: OptionId,
  schema: S,
  metavar: NonEmptyString,
  placeholder: NoInfer<z.output<S>>,
) =>
  marked(
    id,
    option(
      entryIn(OPTIONS, id, "option").word,
      value(schema, metavar, placeholder),
      helpOf(optionIn(CATALOG, id).line),
    ),
  );

/** Option `id` with a value, given or not. */
export const valuedOf = <S extends z.ZodType>(
  id: OptionId,
  schema: S,
  metavar: NonEmptyString,
  placeholder: NoInfer<z.output<S>>,
) => optional(optionOf(id, schema, metavar, placeholder));

/** Option `id` with no value: given or not. */
export const flagOf = (id: OptionId) =>
  marked(
    id,
    flag(entryIn(OPTIONS, id, "option").word, { description: helpOf(optionIn(CATALOG, id).line) }),
  );

/** Argument `id`, its word the catalog's: an argument is never withheld (Design 8). */
export const argumentOf = <S extends z.ZodType>(
  id: ArgumentId,
  schema: S,
  placeholder: NoInfer<z.output<S>>,
) => safe(argument(value(schema, entryIn(ARGUMENTS, id, "argument").word, placeholder)));

/** Command `id`'s name, as dalbo keeps it. */
export const nameOf = (id: CommandId): CommandName => commandNameSchema.parse(id);

/** Command `id` in its group, read by its word, with its line as its help. */
export const commandOf = <T>(id: CommandId, parser: Parser<"sync", T>) =>
  command(commandIn(CATALOG, id).word, parser, {
    description: helpOf(commandIn(CATALOG, id).line),
  });
