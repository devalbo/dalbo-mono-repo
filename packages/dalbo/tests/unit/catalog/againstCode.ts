import type { Usage, UsageTerm } from "@optique/core/usage";
import { shownWords, type ShownWords } from "dalbo-brands";
import type { Catalog, CatalogCommand } from "../../../src/catalog/schema.ts";
import type { Declared } from "../../../src/recording/recorded.ts";
import { kindOf, markOf, type TermWord, termWordSchema } from "../../../src/recording/marks.ts";

/**
 * slice-016a, Done when 2: the catalog held to the code both ways. Every built command is one the
 * code declares, and each declared command is in it; each takes the options and arguments the
 * catalog says, each needed or not as its parser has it, each marked as the code marks it.
 */

/** An option or argument as a parser's usage has it: needed when nothing around it is optional. */
interface Taken {
  readonly word: TermWord;
  readonly kind: "option" | "argument";
  readonly needed: boolean;
  readonly many: boolean;
}

const takenIn = (terms: Usage, needed: boolean, many: boolean): readonly Taken[] =>
  terms.flatMap((term) => takenOf(term, needed, many));

/** The kinds that take nothing: what's left once each of the rest is told, so one Optique adds later is refused by the typecheck. */
type TakesNothing = Extract<UsageTerm, { readonly type: "command" | "literal" | "ellipsis" }>;
const nothingFrom = (_term: TakesNothing): readonly Taken[] => [];

const takenOf = (term: UsageTerm, needed: boolean, many: boolean): readonly Taken[] => {
  if (term.type === "passthrough")
    throw new Error("a passthrough takes what isn't catalogued: none is declared");
  if (term.type === "option")
    return term.names.map((name) => ({
      word: termWordSchema.parse(name),
      kind: "option",
      needed,
      many,
    }));
  if (term.type === "argument")
    return [{ word: termWordSchema.parse(term.metavar), kind: "argument", needed, many }];
  if (term.type === "optional") return takenIn(term.terms, false, many);
  if (term.type === "multiple") return takenIn(term.terms, needed && term.min > 0, true);
  if (term.type === "sequence") return takenIn(term.terms, needed, many);
  if (term.type === "exclusive") return term.terms.flatMap((each) => takenIn(each, false, many));
  return nothingFrom(term);
};

/**
 * What the catalog says `command` takes, in the code's words: its options, then the ones every
 * command takes, but the runner's (`--help`), which no parser has.
 */
const saidOf = (catalog: Catalog, command: CatalogCommand) => {
  const words = new Map(catalog.options.map((option) => [option.id, option]));
  const uses = [
    ...command.options,
    ...catalog.everyCommand.map((option) => ({ option, needed: false })),
  ].filter(({ option }) => words.get(option)?.runner !== true);
  return {
    options: uses.map(({ option, needed }) => {
      const entry = words.get(option);
      return { word: entry === undefined ? null : termWordSchema.parse(entry.word), needed };
    }),
    arguments: command.arguments,
  };
};

/** An argument's word, need and count, to compare in order. */
const shapeOf = (
  each:
    | Pick<Taken, "word" | "needed" | "many">
    | Pick<CatalogCommand["arguments"][number], "word" | "needed" | "many">,
): ShownWords => shownWords(`${each.word} ${String(each.needed)} ${String(each.many)}`);

/** Each difference between a command as the catalog says it and as the code declares it. */
const commandDiffers = (
  catalog: Catalog,
  command: CatalogCommand,
  code: Declared,
): readonly ShownWords[] => {
  const taken = takenIn(code.options.usage, true, false);
  const said = saidOf(catalog, command);
  const codeOptions = taken.filter(({ kind }) => kind === "option");
  const out: ShownWords[] = [];
  for (const { word, needed } of said.options) {
    const there = codeOptions.find((each) => each.word === word);
    if (word === null || there === undefined) {
      out.push(shownWords(`${command.id}: the catalog's ${word ?? "option"} isn't in its parser`));
    } else if (there.needed !== needed) {
      out.push(
        shownWords(`${command.id}: ${word} is ${there.needed ? "" : "not "}needed in its parser`),
      );
    }
  }
  for (const { word } of codeOptions) {
    if (!said.options.some((each) => each.word === word))
      out.push(shownWords(`${command.id}: its parser's ${word} isn't in the catalog`));
  }
  const codeArguments = taken.filter(({ kind }) => kind === "argument");
  if (
    codeArguments.map((each) => shapeOf(each)).join() !==
    said.arguments.map((each) => shapeOf(each)).join()
  )
    out.push(
      shownWords(
        `${command.id}: its arguments, their words, needed and many, aren't the catalog's`,
      ),
    );
  return out;
};

/** Each option whose mark, or kind of secret, isn't what the code marks it. */
const marksDiffer = (catalog: Catalog): readonly ShownWords[] =>
  catalog.options.flatMap(({ word, mark, secret }) => {
    const term = termWordSchema.parse(word);
    const coded = markOf(term);
    if (coded === null) return [];
    const kind = kindOf(term) ?? undefined;
    return coded === mark && kind === secret
      ? []
      : [
          shownWords(
            `${word} is ${coded} ${kind ?? ""} in the code, ${mark} ${secret ?? ""} in the catalog`.replaceAll(
              "  ",
              " ",
            ),
          ),
        ];
  });

/** Every difference between the catalog and the code's commands: none when they agree. */
export const differences = (
  catalog: Catalog,
  commands: readonly Declared[],
): readonly ShownWords[] => {
  const built = catalog.commands;
  const out: ShownWords[] = [];
  for (const command of built) {
    const code = commands.find(({ name }) => name === command.id);
    if (code === undefined)
      out.push(shownWords(`${command.id} is built in the catalog, and not declared`));
    else out.push(...commandDiffers(catalog, command, code));
  }
  for (const { name } of commands) {
    if (!built.some(({ id }) => id === name))
      out.push(shownWords(`${name} is declared, and not built in the catalog`));
  }
  return [...out, ...marksDiffer(catalog)];
};
