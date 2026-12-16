import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { catalogOf } from "../../../src/catalog/read.ts";
import {
  CATALOG_JSON_SCHEMA,
  type CatalogInput,
  catalogJsonSchema,
} from "../../../src/catalog/schema.ts";

/**
 * slice-016a, Done when 1 and 4: the catalog parsed through its zod schema, one that isn't valid
 * refused whole, each fault a line saying where; each refinement a test; the JSON Schema file what
 * the zod schema makes.
 */

/** A small catalog, valid: two options, one group, a command in it and one alone. */
const valid = (): CatalogInput => ({
  everyCommand: ["author"],
  options: [
    { id: "author", word: "--author", kind: "an agent", line: "who runs it", mark: "safe" },
    {
      id: "relay",
      word: "--relay",
      kind: "a relay address",
      line: "the relay",
      mark: "withheld",
      secret: "a relay address",
    },
  ],
  groups: [{ id: "slice", word: "slice", line: "one slice" }],
  commands: [
    {
      id: "slice start",
      group: "slice",
      word: "start",
      line: "a slice's branch and plan",
      arguments: [
        { id: "slice", kind: "a slice's id", line: "the slice", needed: true, mark: "safe" },
      ],
      options: [{ option: "relay", needed: false }],
      refuses: ["SLICE_NOT_FOUND"],
      concept: "Slices",
      contract: "slice-start.feature",
      status: "built",
    },
    { id: "poll", word: "poll", line: "your messages", status: "designed", brings: "slice-012" },
  ],
});

/** The lines a catalog changed by `change` is refused with; none when it's read. */
const refused = (change: (catalog: CatalogInput) => unknown): readonly string[] => {
  const read = catalogOf(change(valid()));
  return read.is === "invalid" ? read.lines : [];
};

/** The catalog with its command at `index` changed. */
const command =
  (index: number, change: Readonly<Record<string, unknown>>) =>
  (catalog: CatalogInput): unknown => ({
    ...catalog,
    commands: catalog.commands.map((each, at) => (at === index ? { ...each, ...change } : each)),
  });

/** The catalog with `entries` added to its list `list`. */
const added =
  (list: "options" | "groups" | "commands", ...entries: readonly object[]) =>
  (catalog: CatalogInput): unknown => ({ ...catalog, [list]: [...catalog[list], ...entries] });

/** The catalog with every option's kind of secret `value`, or none. */
const secretAs =
  (value: string | null) =>
  (catalog: CatalogInput): unknown => ({
    ...catalog,
    options: catalog.options.map(({ secret: _gone, ...option }) =>
      value === null ? option : { ...option, secret: value },
    ),
  });

/** The catalog with its second command answering to `word` too. */
const aliased = (word: string) => command(1, { aliases: [{ word, note: "its old name" }] });

const ARGUMENT = { id: "slice", kind: "a slice's id", line: "the slice", needed: true } as const;
const RELAY = { option: "relay", needed: false } as const;
const NAMED = { line: "x", status: "named", brings: "item 1" } as const;

describe("the command catalog's schema (slice-016a, Design 1)", () => {
  it("reads a valid catalog, its lists given where left out", () => {
    const read = catalogOf(valid());
    expect(read.is === "read" ? read.catalog.commands[1] : read).toMatchObject({
      arguments: [],
      options: [],
      aliases: [],
      more: [],
    });
  });

  it("refuses a shape that isn't one, saying where", () => {
    const group = { id: "Slice", word: "slice", line: "one slice" };
    expect(refused((c) => ({ ...c, groups: [group] }))).toEqual([
      "groups[0].id: Invalid string: must match pattern /^[a-z][a-z0-9-]*$/u",
      // The refinements read on past a word that's wrong, so what follows from it is said too.
      "commands[0].group: slice start's group slice isn't a group",
    ]);
    expect(refused((c) => ({ ...c, extra: true }))).toEqual([
      'the catalog: Unrecognized key: "extra"',
    ]);
    // A list that isn't one stops the refinements, so they never read a broken shape.
    expect(refused((c) => ({ ...c, options: 5 }))).toEqual([
      "options: Invalid input: expected array, received number",
    ]);
    const broken = { id: "a", word: "--a", kind: "a", line: "two\nlines", mark: "safe" };
    expect(refused(added("options", broken))).toEqual([
      "options[2].line: a line of the catalog is one line",
    ]);
  });
});

describe("the catalog's options, each once and marked whole (slice-016's Design 2)", () => {
  it("an option, or its word, given twice", () => {
    const again = { id: "author", word: "--by", kind: "an agent", line: "x", mark: "safe" };
    expect(refused(added("options", again))).toEqual([
      "options[2]: the option author is given twice",
    ]);
    expect(refused(added("options", { ...again, id: "by", word: "--author" }))).toEqual([
      "options[2]: the option's word --author is given twice",
    ]);
  });

  it("a withheld option with no kind of secret, and a safe one with one", () => {
    expect(refused(secretAs(null))).toEqual([
      "options[1].secret: --relay is withheld: name its kind of secret",
    ]);
    expect(refused(secretAs("a token"))).toEqual([
      "options[0].secret: --author is safe: it has no kind of secret",
    ]);
  });
});

describe("the catalog's words, each once in its place (slice-016's Designs 2 and 7)", () => {
  it("a group or a command given twice, and a word taken twice at the top", () => {
    expect(refused((c) => ({ ...c, groups: [...c.groups, ...c.groups] }))).toEqual([
      "groups[1]: the group slice is given twice",
      "groups[1].word: slice is taken twice at the top",
    ]);
    expect(refused(added("commands", { ...NAMED, id: "slice start", word: "begin" }))).toEqual([
      "commands[2]: the command slice start is given twice",
    ]);
    expect(refused(added("commands", { ...NAMED, id: "slices", word: "slice" }))).toEqual([
      "commands[2].word: slice is taken twice at the top",
    ]);
    const inGroup = { ...NAMED, id: "slice begin", group: "slice", word: "start" };
    expect(refused(added("commands", inGroup))).toEqual([
      "commands[2].word: start is taken twice in slice",
    ]);
  });

  it("an alias, read, and refused when its place already has its word", () => {
    expect(refused(aliased("ping"))).toEqual([]);
    expect(refused(aliased("slice"))).toEqual([
      "commands[1].aliases[0].word: slice is taken twice at the top",
    ]);
  });
});

describe("what each command names, there and once (slice-016a, Design 8)", () => {
  it("its group, its options, and the options every command takes", () => {
    expect(refused(command(0, { group: "facts" }))).toEqual([
      "commands[0].group: slice start's group facts isn't a group",
    ]);
    expect(refused(command(0, { options: [{ option: "note", needed: false }] }))).toEqual([
      "commands[0].options[0]: slice start takes note, which isn't an option",
    ]);
    expect(refused(command(0, { options: [{ option: "author", needed: false }] }))).toEqual([
      "commands[0].options[0]: author is taken by every command: not named again",
    ]);
    expect(refused(command(0, { options: [RELAY, RELAY] }))).toEqual([
      "commands[0].options[1]: slice start's option relay is given twice",
    ]);
    expect(refused((c) => ({ ...c, everyCommand: ["help"] }))).toEqual([
      "everyCommand[0]: help isn't an option",
    ]);
  });

  it("an argument given twice, and one withheld", () => {
    const safe = { ...ARGUMENT, mark: "safe" };
    expect(refused(command(0, { arguments: [safe, safe] }))).toEqual([
      "commands[0].arguments[1]: slice start's argument slice is given twice",
    ]);
    expect(refused(command(0, { arguments: [{ ...ARGUMENT, mark: "withheld" }] }))).toEqual([
      "commands[0].arguments[0].mark: slice is an argument, and only an option's value is withheld",
    ]);
  });
});

describe("where each command stands (slice-016's Design 1)", () => {
  it("a built command's concept and contract; built, never done by hand", () => {
    const bare = { concept: undefined, contract: undefined, byHand: ["by hand"] };
    expect(refused(command(0, bare))).toEqual([
      "commands[0].concept: slice start is built: name its concept",
      "commands[0].contract: slice start is built: name its contract",
      "commands[0].byHand: slice start is built: it isn't done by hand",
    ]);
  });

  it("what brings one that isn't built; and only a built one differs from its words", () => {
    expect(refused(command(1, { brings: undefined, differs: ["not yet"] }))).toEqual([
      "commands[1].brings: poll isn't built: name the slice or item that brings it",
      "commands[1].differs: poll isn't built: only a built command differs from its words",
    ]);
  });
});

describe("the catalog's JSON Schema file (slice-016a, Done when 4)", () => {
  it("is what the zod schema makes, whole: pnpm --filter dalbo schemas:generate", () => {
    const file = readFileSync(join(import.meta.dirname, "../../..", CATALOG_JSON_SCHEMA), "utf8");
    expect(JSON.parse(file)).toEqual(catalogJsonSchema());
  });
});
