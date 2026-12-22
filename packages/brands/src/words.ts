import { z } from "zod";

/**
 * A branded value and its word, both ways, from the brand's schema alone: nothing is written for a brand to have it.
 * And a sentence, or a table's row, made of them: one template gives the pattern a step matches, the data its words
 * mean, and the words for the data, so the three can't drift apart.
 */

/** A schema read from a word: its input is text, its output the branded value. */
type Word<Value = unknown> = z.ZodType<Value, string>;

const NUMBER = z.codec(
  z.string().regex(/^(?:0|-?[1-9]\d*)$/u, "a whole number is written in digits, no leading zero"),
  z.number(),
  { decode: Number, encode: String },
);

/** `schema`'s word: text and a fixed list as they are, a whole number as its digits. */
function wordOf<S extends z.ZodType<unknown, string>>(schema: S): S;
function wordOf<S extends z.ZodType<unknown, number>>(schema: S): Word<z.output<S>>;
function wordOf(schema: z.ZodType<unknown, string> | z.ZodType<unknown, number>): z.ZodType {
  return schema instanceof z.ZodNumber ? NUMBER.pipe(schema) : schema;
}

/** `word` with its unit after it: `61 ms`. */
const withUnit = <Value>(word: Word<Value>, unit: string): Word<Value> =>
  z
    .codec(z.string().endsWith(` ${unit}`), z.string(), {
      decode: (said) => said.slice(0, -unit.length - 1),
      encode: (bare) => `${bare} ${unit}`,
    })
    .pipe(word);

/** `word`, or `none` where there's no value: `-`, `no branch`. */
const orNone = <Value>(word: Word<Value>, none: string): Word<Value | null> =>
  z
    .codec(z.string(), z.string().nullable(), {
      decode: (said) => (said === none ? null : said),
      encode: (bare) => bare ?? none,
    })
    .pipe(word.nullable());

type Words = Readonly<Record<string, Word>>;
type DataOf<Shape extends Words> = z.output<z.ZodObject<Shape>>;

interface Said<Data> {
  /** The data in the words, each value branded; a throw for words that aren't these, or a value its brand refuses. */
  readonly read: (words: string) => Data;
  /** The words for the data; a throw for data whose words `read` would refuse, or read as something else. */
  readonly say: (data: Data) => string;
}

interface Sentence<Data> extends Said<Data> {
  readonly pattern: RegExp;
  /** The data, from the pattern's captures in order, as a step is given them. */
  readonly captured: (captures: readonly string[]) => Data;
}

/** `words`, once `read` gives back the same data: else a value in them hid where one ends, and they'd mislead. */
const readBack = <Shape extends z.ZodRawShape>(
  fields: z.ZodObject<Shape>,
  read: (words: string) => z.output<z.ZodObject<Shape>>,
  data: z.output<z.ZodObject<Shape>>,
  words: string,
): string => {
  const [given, back] = [data, read(words)].map((one) => new Map(Object.entries(one)));
  const same = Object.keys(fields.shape).every(
    (name) => JSON.stringify(given?.get(name)) === JSON.stringify(back?.get(name)),
  );
  if (!same) throw new Error(`"${words}" reads back as other data`);
  return words;
};

/** A slot in a template: `{name}` one word, `{name…}` one that may hold spaces. */
const SLOTS = /(\{\w+…?\})/u;
interface Slot {
  readonly name: string;
  readonly spaced: boolean;
}
const slotOf = (part: string): Slot | null =>
  SLOTS.test(part)
    ? { name: part.slice(1, -1).replace("…", ""), spaced: part.includes("…") }
    : null;

const escaped = (text: string): string => text.replaceAll(/[$()*+.?[\\\]^{|}]/gu, String.raw`\$&`);

const captureOf = (word: Word | undefined, spaced: boolean): string => {
  if (word instanceof z.ZodEnum) {
    return `(${word.options.map((option) => escaped(String(option))).join("|")})`;
  }
  return spaced ? "(.+?)" : String.raw`(\S+)`;
};

/** `template`'s sentence, each slot one of `shape`'s words; a throw as it's made if the two don't name the same. */
const sentence = <Shape extends Words>(template: string, shape: Shape): Sentence<DataOf<Shape>> => {
  const parts = template.split(SLOTS).map((text) => ({ text, slot: slotOf(text) }));
  const names = parts.flatMap(({ slot }) => (slot === null ? [] : [slot.name]));
  if (names.toSorted().join() !== Object.keys(shape).toSorted().join()) {
    throw new Error(
      `"${template}" has slots ${names.join()}, and words ${Object.keys(shape).join()}`,
    );
  }
  const matched = parts.map(({ text, slot }) =>
    slot === null ? escaped(text) : captureOf(shape[slot.name], slot.spaced),
  );
  const pattern = new RegExp(`^${matched.join("")}$`, "u");
  const fields = z.strictObject(shape);
  const captured = (captures: readonly string[]) =>
    fields.parse(Object.fromEntries(names.map((name, at) => [name, captures[at]])));
  const read = (words: string) => {
    const found = pattern.exec(words);
    if (found === null) throw new Error(`"${words}" isn't "${template}"`);
    return captured(found.slice(1));
  };
  return {
    pattern,
    captured,
    read,
    say: (data) => {
      const said = new Map(Object.entries(z.encode(fields, data)));
      const words = parts.map(({ text, slot }) =>
        slot === null ? text : String(said.get(slot.name)),
      );
      return readBack(fields, read, data, words.join(""));
    },
  };
};

/** A table's row: `shape`'s words in order, two spaces or more between, however they're lined up. */
const tableRow = <Shape extends Words>(shape: Shape): Said<DataOf<Shape>> => {
  const names = Object.keys(shape);
  const fields = z.strictObject(shape);
  const read = (words: string) => {
    const cells = words.trim().split(/ {2,}/u);
    if (cells.length !== names.length) {
      throw new Error(`"${words}" has ${String(cells.length)} cells, not ${names.join()}`);
    }
    return fields.parse(Object.fromEntries(names.map((name, at) => [name, cells[at]])));
  };
  return {
    read,
    say: (data) => {
      const said = new Map(Object.entries(z.encode(fields, data)));
      const words = names.map((name) => String(said.get(name))).join("  ");
      return readBack(fields, read, data, words);
    },
  };
};

export type { Said, Sentence, Word };
export { orNone, sentence, tableRow, withUnit, wordOf };
