import { z } from "zod";
import { type ExportPath, exportPathSchema, valuesTextSchema } from "#src/quick/quick.contract.ts";
import type { ValuesWritten } from "#src/quick/quick.contract.ts";

/**
 * What a package's entry exports by value, written out whole (slice-031g; cl-rp1/311#1): types alone don't show a longest
 * length, a pattern or a word of a closed list. A schema is written wherever it's met, as JSON Schema, both what it takes
 * and what it gives, since the end of a pipe is in the second alone.
 */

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

const listed = (values: Iterable<unknown>, value: object, going: Going): readonly unknown[] =>
  [...values].map((one, n) => written(one, under(going, n, value)));

const isPlain = (value: object): boolean => {
  const kind: unknown = Object.getPrototypeOf(value);
  return kind === Object.prototype || kind === null;
};

const thingWritten = (value: object, going: Going): unknown => {
  if (value instanceof z.core.$ZodType) {
    return (["input", "output"] as const).map((io) =>
      z.toJSONSchema(value, { unrepresentable: "any", io }),
    );
  }
  if (value instanceof RegExp) return ["RegExp", String(value)];
  if (value instanceof Map) return ["Map", listed(value, value, going)];
  if (value instanceof Set) return ["Set", listed(value, value, going)];
  if (Array.isArray(value)) return listed(value, value, going);
  if (isPlain(value)) {
    return Object.entries(value).map(([name, one]) => [
      name,
      written(one, under(going, name, value)),
    ]);
  }
  going.refuse(going.path);
  return null;
};

/** One value: a function by its place alone, since what it does isn't seen. */
const written = (value: unknown, going: Going): unknown => {
  if (going.left.has(going.path)) return ["left", going.path];
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "function") return ["function", going.path];
  if (typeof value === "bigint" || typeof value === "symbol") return [typeof value, String(value)];
  if (typeof value === "number") return ["number", String(value)];
  if (typeof value !== "object") return ["undefined"];
  if (going.within.includes(value)) {
    going.refuse(going.path);
    return null;
  }
  return thingWritten(value, going);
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
