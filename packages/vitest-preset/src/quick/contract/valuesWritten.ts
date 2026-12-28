import { z } from "zod";
import {
  type ExportPath,
  exportPathSchema,
  type ValuesWritten,
  valuesTextSchema,
} from "#src/quick/quick.contract.ts";

/**
 * What a package's entry exports by value, written out whole (slice-031g; cl-rp1/311#1): types alone don't show a longest
 * length, a pattern or a word of a closed list. A schema is written wherever it's met, as JSON Schema, both what it takes
 * and what it gives, since the end of a pipe is in the second alone.
 */

/** A value as it's written out: what JSON has of its own, a schema as JSON Schema, and a list for all else, its kind first. */
type Written =
  | ReturnType<typeof valuesTextSchema.parse>
  | boolean
  | null
  | readonly Written[]
  | z.core.JSONSchema.BaseSchema;
const said = (...words: readonly z.input<typeof valuesTextSchema>[]): readonly Written[] =>
  words.map((word) => valuesTextSchema.parse(word));

/** What's met on the way: where a value is, what it's within, and where one couldn't be written. */
interface Going {
  readonly path: ExportPath;
  readonly within: readonly unknown[];
  readonly refuse: (path: ExportPath) => void;
  /** What's named as not to be written: said by its place, and not gone into. */
  readonly left: ReadonlySet<ExportPath>;
}

const under = (going: Going, name: PropertyKey, value: object): Going => ({
  ...going,
  path: exportPathSchema.parse(`${going.path}.${String(name)}`),
  within: [...going.within, value],
});

const listed = (values: Iterable<unknown>, value: object, going: Going): readonly Written[] =>
  [...values].map((one, n) => written(one, under(going, n, value)));

const isPlain = (value: object): boolean => {
  const kind: unknown = Object.getPrototypeOf(value);
  return kind === Object.prototype || kind === null;
};

const thingWritten = (value: object, going: Going): Written => {
  if (value instanceof z.core.$ZodType)
    return [
      z.toJSONSchema(value, { unrepresentable: "any", io: "input" }),
      z.toJSONSchema(value, { unrepresentable: "any", io: "output" }),
    ];
  if (value instanceof RegExp) return said("RegExp", String(value));
  if (value instanceof Map) return [...said("Map"), listed(value, value, going)];
  if (value instanceof Set) return [...said("Set"), listed(value, value, going)];
  if (Array.isArray(value)) return listed(value, value, going);
  if (isPlain(value)) {
    return Object.entries(value).map(([name, one]) => [
      ...said(name),
      written(one, under(going, name, value)),
    ]);
  }
  going.refuse(going.path);
  return null;
};

/** What isn't a thing with parts, by its kind: a function by its place alone, since what it does isn't seen. */
const plainWritten = (value: unknown, { path }: Going): Written => {
  if (typeof value === "string") return valuesTextSchema.parse(value);
  if (typeof value === "boolean") return value;
  if (typeof value === "function") return said("function", path);
  if (typeof value === "number" || typeof value === "bigint" || typeof value === "symbol")
    return said(typeof value, String(value));
  return said("undefined");
};

/** One value, whatever it is. */
const written = (value: unknown, going: Going): Written => {
  if (going.left.has(going.path)) return said("left", going.path);
  if (value === null) return null;
  if (typeof value !== "object") return plainWritten(value, going);
  if (!going.within.includes(value)) return thingWritten(value, going);
  going.refuse(going.path);
  return null;
};

export const valuesWritten: ValuesWritten = (entry, left) => {
  const refused: ExportPath[] = [];
  const refuse = (path: ExportPath): void => {
    refused.push(path);
  };
  const all = Object.keys(entry)
    .toSorted()
    .map((name) => exportPathSchema.parse(name))
    .map((path) => {
      const value: unknown = Reflect.get(entry, path);
      return [path, written(value, { path, within: [], refuse, left })];
    });
  return { text: valuesTextSchema.parse(JSON.stringify(all)), refused };
};
