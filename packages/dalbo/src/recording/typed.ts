import type { Parser } from "@optique/core";
import type { Usage, UsageTerm } from "@optique/core/usage";
import type { CommandName } from "../facts/kinds/brands.ts";
import { markOf, wordsOf } from "./marks.ts";

/** What stands in a withheld value's place (slice-013a, Design 3). */
export const WITHHELD = "<withheld>";

/** A word as a command line would need it: as it is, or in double quotes, `"` as `\"` (chosen 7). */
export const quoted = (word: string): string =>
  /^[^\s"']+$/u.test(word) ? word : `"${word.replaceAll('"', '\\"')}"`;

/** Whether an option's value is withheld: `--relay`, by its mark. */
const isWithheld = (option: string): boolean => markOf(option) === "withheld";

/** The words, each withheld value as `<withheld>`: after its option, or in `--relay=…`. */
export const withheldIn = (words: readonly string[]): readonly string[] =>
  words.map((word, at) => {
    const before = words[at - 1];
    if (
      before !== undefined &&
      before.startsWith("--") &&
      !before.includes("=") &&
      isWithheld(before)
    ) {
      return WITHHELD;
    }
    const [name = "", ...value] = word.split("=");
    return word.startsWith("--") && value.length > 0 && isWithheld(name)
      ? `${name}=${WITHHELD}`
      : word;
  });

/** `commandTyped` (Design 2): the words as the shell gave them, after `dalbo`, withheld applied. */
export const typedOf = (words: readonly string[]): string =>
  ["dalbo", ...withheldIn(words).map((word) => quoted(word))].join(" ");

/** Each option a usage takes, in the order it's declared, and whether it takes a value. */
const optionsOf = (usage: Usage): ReadonlyMap<string, boolean> =>
  new Map(usage.flatMap((term) => optionTerms(term)));

const optionTerms = (term: UsageTerm): readonly (readonly [string, boolean])[] => {
  if (term.type === "option") {
    return term.names.map((name) => [name, term.metavar !== undefined] as const);
  }
  if (term.type === "optional" || term.type === "multiple" || term.type === "sequence") {
    return term.terms.flatMap((each) => optionTerms(each));
  }
  if (term.type === "exclusive") {
    return term.terms.flatMap((each) => each.flatMap((one) => optionTerms(one)));
  }
  return [];
};

/** The words read as a command does: its positionals, and each option given with its value. */
const givenIn = (words: readonly string[], takesValue: ReadonlyMap<string, boolean>) => {
  const positionals: string[] = [];
  const options = new Map<string, string | null>();
  const rest = [...words];
  for (let word = rest.shift(); word !== undefined; word = rest.shift()) {
    if (!word.startsWith("--")) {
      positionals.push(word);
      continue;
    }
    const [name = "", ...inline] = word.split("=");
    if (takesValue.get(name) === true) {
      options.set(name, inline.length > 0 ? inline.join("=") : (rest.shift() ?? ""));
    } else {
      options.set(name, null);
    }
  }
  return { positionals, options };
};

/**
 * `resolvedToCommand` (chosen 4): `dalbo <name>`, its positionals, then each option given, in the
 * order the command declares them, a flag as `--flag`; withheld applied, and quoted so it reads back.
 */
export const resolvedOf = (
  name: CommandName,
  words: readonly string[],
  options: Parser,
): string => {
  const takesValue = optionsOf(options.usage);
  const given = givenIn(words, takesValue);
  const ordered = wordsOf(options.usage)
    .filter((word, at, all) => word.startsWith("--") && all.indexOf(word) === at)
    .flatMap((option) => {
      const value = given.options.get(option);
      if (value === undefined) return [];
      return value === null ? [option] : [option, value];
    });
  return typedOf([...name.split(" "), ...given.positionals, ...ordered]);
};

/**
 * A command line's words (chosen 7): split on spaces; `"…"` and `'…'` keep spaces, `\"` inside
 * double quotes is a quote; `$`, backticks, `*` and `~` are text. Null when a quote is left open.
 */
export const splitWords = (line: string): readonly string[] | null => {
  const words: string[] = [];
  let word = "";
  let started = false;
  let quote: '"' | "'" | null = null;
  for (let at = 0; at < line.length; at += 1) {
    const char = line.charAt(at);
    if (quote !== null) {
      if (quote === '"' && char === "\\" && line.charAt(at + 1) === '"') {
        word += '"';
        at += 1;
      } else if (char === quote) {
        quote = null;
      } else {
        word += char;
      }
    } else if (char === '"' || char === "'") {
      quote = char;
      started = true;
    } else if (/\s/u.test(char)) {
      if (started) words.push(word);
      word = "";
      started = false;
    } else {
      word += char;
      started = true;
    }
  }
  if (quote !== null) return null;
  if (started) words.push(word);
  return words;
};
