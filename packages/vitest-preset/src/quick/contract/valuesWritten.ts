import { counted } from "dalbo-brands";
import { z } from "zod";
import {
  type ExportPath,
  exportPathSchema,
  type Exports,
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
  readonly within: ReadonlySet<WeakKey>;
  readonly refuse: (path: ExportPath) => void;
  /** What's named as not to be written: said by its place, and not gone into. */
  readonly left: ReadonlySet<ExportPath>;
}

/** A value read by its kind: written already, or what it holds, still to be; `self`, itself, to know it by where it's met within itself. */
type Read =
  | { readonly is: "written"; readonly as: Written }
  | { readonly is: "function" }
  | { readonly is: "table"; readonly self: WeakKey; readonly parts: Exports }
  | {
      readonly is: "list";
      readonly kind: "Map" | "Set" | null;
      readonly self: WeakKey;
      readonly parts: Exports;
    };

type Holder = Extract<Read, { readonly is: "table" | "list" }>;

/** What JSON has no word for, by its kind and its own words. */
const wordlessSchema = z.union([
  counted("a number an entry exports", z.number()),
  z.nan(),
  z.literal([Infinity, -Infinity]),
  z.custom<bigint>((value) => typeof value === "bigint"),
  z.symbol(),
]);

/** Every kind of value that can be written, the first it's of; none, for one that can't, as a class's. */
const readSchema = z.union([
  z
    .union([z.null(), z.boolean(), valuesTextSchema])
    .transform((as): Read => ({ is: "written", as })),
  wordlessSchema.transform((value): Read => ({
    is: "written",
    as: said(typeof value, String(value)),
  })),
  z.undefined().transform((): Read => ({ is: "written", as: said("undefined") })),
  // By its place alone, since what it does isn't seen.
  z.instanceof(Function).transform((): Read => ({ is: "function" })),
  z.instanceof(z.core.$ZodType).transform((schema): Read => ({
    is: "written",
    as: [
      z.toJSONSchema(schema, { unrepresentable: "any", io: "input" }),
      z.toJSONSchema(schema, { unrepresentable: "any", io: "output" }),
    ],
  })),
  z
    .instanceof(RegExp)
    .transform((value): Read => ({ is: "written", as: said("RegExp", String(value)) })),
  z.instanceof(Map).transform((self): Read => ({
    is: "list",
    kind: "Map",
    self,
    parts: Object.fromEntries([...self].entries()),
  })),
  z.instanceof(Set).transform((self): Read => ({
    is: "list",
    kind: "Set",
    self,
    parts: Object.fromEntries([...self].entries()),
  })),
  z.instanceof(Array).transform((self): Read => ({
    is: "list",
    kind: null,
    self,
    parts: Object.fromEntries([...self].entries()),
  })),
  z
    .custom<Exports>(
      (value) =>
        z.core.util.isObject(value) &&
        [Object.prototype, null].includes(Reflect.getPrototypeOf(value)),
    )
    .transform((self): Read => ({ is: "table", self, parts: self })),
]);

/** A part's name, and it written. */
type PartWritten = readonly [ReturnType<typeof valuesTextSchema.parse>, Written];

/** Each part by its name, written from where it is, `self` known as gone into. */
const partsWritten = (
  { self, parts }: Pick<Holder, "self" | "parts">,
  going: Going,
): readonly PartWritten[] => {
  const within = new Set([...going.within, self]);
  return Object.keys(parts).map((name): PartWritten => {
    const path = exportPathSchema.parse(`${going.path}.${name}`);
    return [valuesTextSchema.parse(name), written(parts, name, { ...going, within, path })];
  });
};

/** What holds others, written with them; one met within itself refused, as it has no end. */
const holderWritten = (read: Holder, going: Going): Written => {
  if (going.within.has(read.self)) {
    going.refuse(going.path);
    return null;
  }
  const parts = partsWritten(read, going);
  if (read.is === "table") return parts;
  const list = parts.map(([, one]) => one);
  return read.kind === null ? list : [...said(read.kind), list];
};

/** What `holder` has by `name`, whatever it is. */
const written = (holder: Exports, name: keyof Exports, going: Going): Written => {
  if (going.left.has(going.path)) return said("left", going.path);
  const { data: read } = readSchema.safeParse(holder[name]);
  if (read === undefined) {
    going.refuse(going.path);
    return null;
  }
  if (read.is === "written") return read.as;
  return read.is === "function" ? said("function", going.path) : holderWritten(read, going);
};

export const valuesWritten: ValuesWritten = (entry, left) => {
  const refused: ExportPath[] = [];
  const refuse = (path: ExportPath): void => {
    refused.push(path);
  };
  const all = Object.keys(entry)
    .toSorted()
    .map((name) => {
      const path = exportPathSchema.parse(name);
      return [path, written(entry, name, { path, within: new Set(), refuse, left })];
    });
  return { text: valuesTextSchema.parse(JSON.stringify(all)), refused };
};
