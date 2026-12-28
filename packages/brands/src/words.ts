import { z } from "zod";
import { counted, type ShownWords, shownWords, uncheckedBrand } from "./declaredLeaves.ts";
import type { Inferred } from "./inferred.ts";

/**
 * A branded value and its word, both ways, from the brand's schema alone: nothing is written for a brand to have it.
 * And a sentence, or a table's row, made of them: one template gives the pattern a step matches, the data its words
 * mean, and the words for the data, so the three can't drift apart.
 */

/**
 * Text on its way between a word and what it says. No brand, since it's piped into any brand's own schema, which takes
 * plain text and refuses what isn't its own.
 */
const TEXT = z.string();
/** Words as a step or a terminal gives them, before a schema has read them. */
type Written = z.input<typeof TEXT>;

/** A schema read from a word: its input is text, its output the branded value. */
type Word<Value = z.core.util.JSONType> = z.ZodType<Value, Written>;

const NUMBER = z.codec(
  TEXT.regex(/^(?:0|-?[1-9]\d*)$/u, "a whole number is written in digits, no leading zero"),
  counted("what the digits come to, for a brand's own schema to read", z.number()),
  { decode: Number, encode: String },
);

/** `schema`'s word: text and a fixed list as they are, a whole number as its digits. */
function wordOf<S extends Word>(schema: S): S;
function wordOf<S extends z.ZodNumber>(schema: S): Word<z.output<S>>;
function wordOf(schema: Word | z.ZodNumber): z.ZodType {
  return schema instanceof z.ZodNumber ? NUMBER.pipe(schema) : schema;
}

/** `word` with its unit after it: `61 ms`. */
const withUnit = <Value>(word: Word<Value>, unit: Written): Word<Value> => {
  const ending = shownWords(` ${unit}`);
  return z
    .codec(TEXT.endsWith(ending), TEXT, {
      decode: (said) => said.slice(0, -ending.length),
      encode: (bare) => `${bare}${ending}`,
    })
    .pipe(word);
};

/** `word`, or `none` where there's no value: `-`, `no branch`. */
const orNone = <Value>(word: Word<Value>, none: Written): Word<Value | null> => {
  const nothing = shownWords(none);
  return z
    .codec(TEXT, TEXT.nullable(), {
      decode: (said) => (said === nothing ? null : said),
      encode: (bare) => bare ?? nothing,
    })
    .pipe(word.nullable());
};

type Words = Readonly<Record<Written, Word>>;
type DataOf<Shape extends Words> = z.output<z.ZodObject<Shape>>;

interface Said<Data> {
  /** The data in the words, each value branded; a throw for words that aren't these, or a value its brand refuses. */
  readonly read: (words: Written) => Data;
  /** The words for the data; a throw for data whose words `read` would refuse, or read as something else. */
  readonly say: (data: Data) => ShownWords;
}

interface Sentence<Data> extends Said<Data> {
  readonly pattern: RegExp;
  /** The data, from the pattern's captures in order, as a step is given them. */
  readonly captured: (captures: readonly Written[]) => Data;
}

/** The fields of a sentence or a row, and how its words are read. */
interface Read<Shape extends Words> {
  readonly fields: z.ZodObject<Shape>;
  readonly read: Said<DataOf<Shape>>["read"];
}

/** `words`, once `read` gives back the same data: else a value in them hid where one ends, and they'd mislead. */
const readBack = <Shape extends Words>(
  { fields, read }: Read<Shape>,
  data: DataOf<Shape>,
  words: ShownWords,
): ShownWords => {
  const [given, back] = [data, read(words)].map((one) => new Map(Object.entries(one)));
  const same = Object.keys(fields.shape).every(
    (name) => JSON.stringify(given?.get(name)) === JSON.stringify(back?.get(name)),
  );
  if (!same) throw new Error(`"${words}" reads back as other data`);
  return words;
};

/** The words of `data` by the names of their fields, as each field's schema writes them. */
const wordsOf = <Shape extends Words>(fields: z.ZodObject<Shape>, data: DataOf<Shape>) => {
  const said = new Map(Object.entries(z.encode(fields, data)));
  return (name: SlotName): ShownWords => shownWords(String(said.get(name)));
};

/** A slot in a template: `{name}` one word, `{name…}` one that may hold spaces. */
const SLOTS = /(?<slot>\{\w+…?\})/u;
const slotNameSchema = uncheckedBrand("SlotName");
type SlotName = Inferred<typeof slotNameSchema>;
interface Slot {
  readonly name: SlotName;
  readonly spaced: boolean;
}
const slotOf = (part: ShownWords): Slot | null =>
  SLOTS.test(part)
    ? {
        name: slotNameSchema.parse(part.slice(1, -1).replace("…", "")),
        spaced: part.includes("…"),
      }
    : null;

const escaped = (text: ShownWords): ShownWords =>
  shownWords(text.replaceAll(/[$()*+.?[\\\]^{|}]/gu, String.raw`\$&`));

const captureOf = (word: Word | undefined, spaced: Slot["spaced"]): ShownWords => {
  if (word instanceof z.ZodEnum) {
    const options = word.options.map((option) => escaped(shownWords(String(option))));
    return shownWords(`(${options.join("|")})`);
  }
  return shownWords(spaced ? "(.+?)" : String.raw`(\S+)`);
};

/** A template taken apart: its own words, and its slots where they come. */
interface Part {
  readonly text: ShownWords;
  readonly slot: Slot | null;
}
const partsOf = (template: ShownWords): readonly Part[] =>
  template.split(SLOTS).map((part) => {
    const text = shownWords(part);
    return { text, slot: slotOf(text) };
  });

const namesIn = (shape: Words): readonly SlotName[] =>
  Object.keys(shape).map((name) => slotNameSchema.parse(name));

/** The slots' names in order; a throw where they aren't the words'. */
const namesOf = (
  template: ShownWords,
  parts: readonly Part[],
  shape: Words,
): readonly SlotName[] => {
  const names = parts.flatMap(({ slot }) => (slot === null ? [] : [slot.name]));
  const given = namesIn(shape);
  if (names.toSorted().join(",") !== given.toSorted().join(",")) {
    throw new Error(`"${template}" has slots ${names.join(",")}, and words ${given.join(",")}`);
  }
  return names;
};

const patternOf = (parts: readonly Part[], shape: Words): RegExp => {
  const matched = parts.map(({ text, slot }) =>
    slot === null ? escaped(text) : captureOf(shape[slot.name], slot.spaced),
  );
  return new RegExp(`^${matched.join("")}$`, "u");
};

/** `template`'s sentence, each slot one of `shape`'s words; a throw as it's made if the two don't name the same. */
const sentence = <Shape extends Words>(
  template: Written,
  shape: Shape,
): Sentence<DataOf<Shape>> => {
  const whole = shownWords(template);
  const parts = partsOf(whole);
  const names = namesOf(whole, parts, shape);
  const pattern = patternOf(parts, shape);
  const fields = z.strictObject(shape);
  const captured = (captures: readonly Written[]) =>
    fields.parse(Object.fromEntries(names.map((name, at) => [name, captures[at]])));
  const read = (words: Written) => {
    const said = shownWords(words);
    const found = pattern.exec(said);
    if (found === null) throw new Error(`"${said}" isn't "${whole}"`);
    return captured(found.slice(1));
  };
  return {
    pattern,
    captured,
    read,
    say: (data) => {
      const wordFor = wordsOf(fields, data);
      const words = parts.map(({ text, slot }) => (slot === null ? text : wordFor(slot.name)));
      return readBack({ fields, read }, data, shownWords(words.join("")));
    },
  };
};

/** A table's row: `shape`'s words in order, two spaces or more between, however they're lined up. */
const tableRow = <Shape extends Words>(shape: Shape): Said<DataOf<Shape>> => {
  const names = namesIn(shape);
  const fields = z.strictObject(shape);
  const read = (words: Written) => {
    const said = shownWords(words);
    const cells = said.trim().split(/ {2,}/u);
    if (cells.length !== names.length) {
      throw new Error(`"${said}" has ${String(cells.length)} cells, not ${names.join(",")}`);
    }
    return fields.parse(Object.fromEntries(names.map((name, at) => [name, cells[at]])));
  };
  return {
    read,
    say: (data) => {
      const words = names.map(wordsOf(fields, data)).join("  ");
      return readBack({ fields, read }, data, shownWords(words));
    },
  };
};

export type { Said, Sentence, Word };
export { orNone, sentence, tableRow, withUnit, wordOf };
