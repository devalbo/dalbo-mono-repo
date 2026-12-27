import { describe, expect, it } from "vitest";
import { type CatalogRead, catalogOf } from "../../../src/catalog/read.ts";
import type { CatalogInput } from "../../../src/catalog/schema.ts";

/**
 * slice-016a, Done when 1: the catalog parsed through its zod schema, one that isn't valid refused
 * whole, each fault a line saying where; each refinement a test.
 */

type CommandInput = CatalogInput["commands"][number];
type OptionInput = CatalogInput["options"][number];

/** A command's fields as changed, one taken out given as undefined; a `status` and what `brings` it were a command's once. */
type Changed = {
  readonly [Field in keyof CommandInput]?: CommandInput[Field] | undefined;
} & Readonly<Partial<Record<"status" | "brings", CommandInput["line"]>>>;

/** A catalog as a test gives it to be read: a command's fields changed, a list that isn't one, or a key there isn't. */
type Given = Omit<CatalogInput, "commands" | "options"> & {
  readonly commands: readonly (CommandInput | Changed)[];
  readonly options: CatalogInput["options"] | 5;
  readonly extra?: true;
};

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
        {
          id: "slice",
          word: "SLICE",
          kind: "a slice's id",
          line: "the slice",
          needed: true,
          mark: "safe",
        },
      ],
      options: [{ option: "relay", needed: false }],
      refuses: ["SLICE_NOT_FOUND"],
      concept: "Slices",
      contract: "slice-start.feature",
    },
    {
      id: "slices",
      word: "slices",
      line: "every slice",
      concept: "Slices",
      contract: "slices.feature",
    },
  ],
});

/** The lines a catalog changed by `change` is refused with; none when it's read. */
const refused = (change: (catalog: CatalogInput) => Given) => {
  const read = catalogOf(change(valid()));
  return read.is === "invalid" ? read.lines : [];
};

/** The second command of a catalog read, or what was said in its place. */
const secondIn = (read: CatalogRead) => (read.is === "read" ? read.catalog.commands[1] : read);

/** The catalog with its command at `index` changed. */
const command =
  (index: 0 | 1, change: Changed) =>
  (catalog: CatalogInput): Given => ({
    ...catalog,
    commands: catalog.commands.map((each, at) => (at === index ? { ...each, ...change } : each)),
  });

/** The catalog with `entries` added to its list `list`. */
const added =
  (list: "options" | "commands", ...entries: readonly (OptionInput | CommandInput)[]) =>
  (catalog: CatalogInput): Given => ({ ...catalog, [list]: [...catalog[list], ...entries] });

/** The catalog with every option's kind of secret `value`, or none. */
const secretAs =
  (value: OptionInput["secret"] | null) =>
  (catalog: CatalogInput): Given => ({
    ...catalog,
    options: catalog.options.map(({ secret: _gone, ...option }) =>
      value === null ? option : { ...option, secret: value },
    ),
  });

/** The catalog with its second command answering to `word` too. */
const aliased = (word: CommandInput["word"]) =>
  command(1, { aliases: [{ word, note: "its old name" }] });

const ARGUMENT = {
  id: "slice",
  word: "SLICE",
  kind: "a slice's id",
  line: "the slice",
  needed: true,
};
const RELAY = { option: "relay", needed: false };
const OPTION: Omit<OptionInput, "id" | "word"> = { kind: "an agent", line: "x", mark: "safe" };
const BUILT = { line: "x", concept: "Slices", contract: "x.feature" };

describe("the command catalog's schema (slice-016a, Design 1)", () => {
  it("reads a valid catalog, its lists given where left out", () => {
    // Act
    const read = catalogOf(valid());

    // Assert
    expect(secondIn(read)).toMatchObject({
      arguments: [],
      options: [],
      aliases: [],
      more: [],
    });
  });

  it("refuses a shape that isn't one, saying where", () => {
    // Arrange
    const group = { id: "Slice", word: "slice", line: "one slice" };

    // Act, Assert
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

    // Arrange
    const broken = { ...OPTION, id: "a", word: "--a", line: "two\nlines" };

    // Act, Assert
    expect(refused(added("options", broken))).toEqual([
      "options[2].line: a line of the catalog is one line",
    ]);
  });
});

describe("the catalog's options, each once and marked whole (slice-016's Design 2)", () => {
  it("an option, or its word, given twice", () => {
    // Arrange
    const again = { ...OPTION, id: "author", word: "--by" };

    // Act, Assert
    expect(refused(added("options", again))).toEqual([
      "options[2]: the option author is given twice",
    ]);
    expect(refused(added("options", { ...again, id: "by", word: "--author" }))).toEqual([
      "options[2]: the option's word --author is given twice",
    ]);
  });

  it("a withheld option with no kind of secret, and a safe one with one", () => {
    // Act, Assert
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
    // Act, Assert
    expect(refused((c) => ({ ...c, groups: [...c.groups, ...c.groups] }))).toEqual([
      "groups[1]: the group slice is given twice",
      "groups[1].word: slice is taken twice at the top",
    ]);
    expect(refused(added("commands", { ...BUILT, id: "slice start", word: "begin" }))).toEqual([
      "commands[2]: the command slice start is given twice",
    ]);
    expect(refused(added("commands", { ...BUILT, id: "list", word: "slice" }))).toEqual([
      "commands[2].word: slice is taken twice at the top",
    ]);

    // Arrange
    const inGroup = { ...BUILT, id: "slice begin", group: "slice", word: "start" };

    // Act, Assert
    expect(refused(added("commands", inGroup))).toEqual([
      "commands[2].word: start is taken twice in slice",
    ]);
  });

  it("an alias, read, and refused when its place already has its word", () => {
    // Act, Assert
    expect(refused(aliased("ping"))).toEqual([]);
    expect(refused(aliased("slice"))).toEqual([
      "commands[1].aliases[0].word: slice is taken twice at the top",
    ]);
  });
});

/** The catalog with `slice`'s own command named `own`, and `slices` with the word and the group `change` gives it. */
const owned =
  (own: CommandInput["id"], change: Pick<CommandInput, "word" | "group">) =>
  (catalog: CatalogInput): Given => ({
    ...catalog,
    groups: catalog.groups.map((each) => ({ ...each, own })),
    commands: catalog.commands.map((each) =>
      each.id === "slices" ? { ...each, ...change } : each,
    ),
  });

describe("a group's own command, typed by the group's word alone (slice-012e)", () => {
  it("read when it's at the top, typed by its group's word", () => {
    // Act, Assert
    expect(refused(owned("slices", { word: "slice" }))).toStrictEqual([]);
  });

  it("refused when it isn't a command, is in a group, or has its own word", () => {
    // Arrange
    const said = "groups[0].own: slices isn't a command at the top typed slice";

    // Act, Assert
    expect(refused(owned("nothing", { word: "slice" }))).toStrictEqual([
      "commands[1].word: slice is taken twice at the top",
      "groups[0].own: nothing isn't a command at the top typed slice",
    ]);
    expect(refused(owned("slices", { word: "list", group: "slice" }))).toStrictEqual([said]);
    expect(refused(owned("slices", { word: "every" }))).toStrictEqual([said]);
  });
});

describe("what each command names, there and once (slice-016a, Design 8)", () => {
  it("its group, its options, and the options every command takes", () => {
    // Act, Assert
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
    // Arrange
    const safe: NonNullable<CommandInput["arguments"]>[number] = { ...ARGUMENT, mark: "safe" };

    // Act, Assert
    expect(refused(command(0, { arguments: [safe, safe] }))).toEqual([
      "commands[0].arguments[1]: slice start's argument slice is given twice",
    ]);
    expect(refused(command(0, { arguments: [{ ...ARGUMENT, mark: "withheld" }] }))).toEqual([
      "commands[0].arguments[0].mark: slice is an argument, and only an option's value is withheld",
    ]);
  });
});

describe("only built commands, each with its concept and contract (slice-016a, R11)", () => {
  it("a command with no concept or contract, and one with a status, refused", () => {
    // Act, Assert
    expect(refused(command(0, { concept: undefined, contract: undefined }))).toEqual([
      "commands[0].concept: Invalid input: expected string, received undefined",
      "commands[0].contract: Invalid input: expected string, received undefined",
    ]);
    expect(refused(command(1, { status: "designed", brings: "slice-012" }))).toEqual([
      'commands[1]: Unrecognized keys: "status", "brings"',
    ]);
  });
});
