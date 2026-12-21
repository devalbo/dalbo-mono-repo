import { z } from "zod";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { type SlikNumber, slikNumberSchema } from "../../../src/facts/kinds/brands.ts";

/**
 * The messages a header's clause, or an inbox line, names (slice-012f's plan, Design 1's grammar; the contract's
 * answers 53 to 56): `<writer> msg N`, `msgs A and B`, `A, B and C`, `A to B` and `A-B`, `msg 13 and msg 14`. Pure.
 */

/** A name as a box writes it, before it's read against the agents (`cl-vk7`, `devalbo`, `clanker-1`, `reader`). */
export const nameWrittenSchema = defaultBranded("NameWritten", z.string().min(1)).schema();
export type NameWritten = Inferred<typeof nameWrittenSchema>;

/** A message named: its writer as written, its number, and whether a range gave it (a gap there is listed). */
export interface TargetWritten {
  readonly writer: NameWritten;
  readonly number: SlikNumber;
  readonly ranged: boolean;
}

/** A name a box writes with no `msg` after it: hyphened, as every clanker's is, or devalbo. */
export const NAME = String.raw`(?:[a-z][a-z0-9]*(?:-[a-z0-9]+)+|devalbo)`;

/** Between two numbers of one list: a comma, `and`, `to` or `-` for a range, a `msg` again; in an inbox, a space. */
const separator = (spaced: boolean): string =>
  String.raw`(?:\s*,\s*(?:and\s+)?|\s+and\s+|\s+to\s+|\s*-\s*${spaced ? String.raw`|\s+` : ""})(?:msgs?\s+)?`;

/** A list of numbers, as one header's target, or one inbox line's, writes it. */
export const numberList = (spaced: boolean): string =>
  String.raw`#?\d+(?:${separator(spaced)}#?\d+)*`;

/** A number of a list: whether a range gave it, and whether an inbox's aside named it (`#`), for the record alone. */
export interface NumberNamed {
  readonly number: SlikNumber;
  readonly ranged: boolean;
  readonly aside: boolean;
}

/** Each number of a list, a range's every number between, in order. */
export const numbersOf = (list: string): readonly NumberNamed[] => {
  const numbers: NumberNamed[] = [];
  let ranging = false;
  let last = 0;
  for (const [token] of list.matchAll(/#?\d+|\bto\b|-/gu)) {
    if (token === "to" || token === "-") {
      ranging = true;
      continue;
    }
    const aside = token.startsWith("#");
    const to = Number(token.replace("#", ""));
    const from = ranging ? last + 1 : to;
    last = to;
    for (let each = from; each <= to; each += 1) {
      numbers.push({ number: slikNumberSchema.parse(each), ranged: ranging, aside });
    }
    ranging = false;
  }
  return numbers;
};

/** Whether a list says more than one number, or a range: written as a target each, spelled out (answer 41). */
export const spelledOut = (list: string): boolean => /\d\D+\d/u.test(list);

/** `numbersOf`'s each, as a target of `writer`. */
export const targetsOf = (writer: NameWritten, list: string): readonly TargetWritten[] =>
  numbersOf(list).map(({ number, ranged }) => ({ writer, number, ranged }));

/** A regex match's group, or empty where it took no part. */
export const groupOf = (found: RegExpMatchArray, at: number): string => found[at] ?? "";

/** `text` up to where `pattern` first matches, or all of it. */
export const upTo = (text: string, pattern: RegExp): string => {
  const at = text.search(pattern);
  return at < 0 ? text : text.slice(0, at);
};
