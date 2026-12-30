import { describe, expect, it } from "vitest";
import { movingRefusalSaid } from "#src/cli/moving/refused.ts";
import { movingSaid } from "#src/cli/moving/said.ts";
import { codemodRefusedSchema } from "#src/codemod.contract.ts";
import {
  movedReportSchema,
  movingRefusedSchema,
  renamedReportSchema,
} from "#src/moving.contract.ts";
import type { Source } from "#tests/helpers/onFiles.ts";

/** What `move` and `rename` print, line by line (slice-064b, Designs 2, 5 to 10). */

const ONE = "packages/a/src/one.ts";
const TWO = "packages/c/src/one.ts";
const MOVED = {
  asked: { codemod: "move", moves: [{ from: ONE, to: TWO }] },
  saving: "writes",
  moved: [{ from: ONE, to: TWO }],
  changed: [{ file: "packages/a/src/use.ts", places: 2 }],
  packages: [],
  rows: [],
  rules: [],
  mentions: [],
};
const RENAMED = {
  asked: { codemod: "rename", file: ONE, of: null, name: "a", to: "b", withSchemaKeys: false },
  saving: "only-says",
  changed: [{ file: ONE, places: 1 }],
  schemaKeys: [],
  mentions: [],
};
const lines = (...each: readonly Source[]) => each.join("\n");
const movedPrints = (more: object) =>
  movingSaid(movedReportSchema.parse({ ...MOVED, ...more })).join("\n");
const renamedPrints = (more: object) =>
  movingSaid(renamedReportSchema.parse({ ...RENAMED, ...more })).join("\n");

describe("a move's report", () => {
  it("begins with the command that makes it again, then what moved and what changed", () => {
    // Act
    const said = [movedPrints({}), movedPrints({ saving: "only-says" })];

    // Assert
    const command = `pnpm codemod move --from ${ONE} --to ${TWO}`;
    expect(said).toStrictEqual([
      lines(
        `${command} --write`,
        "moved 1 file",
        `  ${ONE} to ${TWO}`,
        "changed 2 places in 1 file",
        "  packages/a/src/use.ts: 2",
      ),
      lines(
        command,
        "would move 1 file",
        `  ${ONE} to ${TWO}`,
        "would change 2 places in 1 file",
        "  packages/a/src/use.ts: 2",
      ),
    ]);
  });

  const PACKAGE = {
    package: "packages/c",
    dependsOn: [
      { name: "tidy", in: "devDependencies", ours: false },
      { name: "a", in: "dependencies", ours: true },
    ],
    entries: [{ entry: "./made", file: TWO }],
    gives: [
      { name: "one", usedBy: "code" },
      { name: "two", usedBy: "tests" },
    ],
  };

  it.each([
    { saving: "writes", next: ["next: pnpm install, since a package depends on something new"] },
    { saving: "only-says", next: [] },
  ])("says what a package comes to need and to give, $saving", ({ saving, next }) => {
    // Act
    const said = movedPrints({ saving, packages: [PACKAGE] });

    // Assert
    expect(said.split("\n").slice(5)).toStrictEqual([
      "depends on something new:",
      "  packages/c: tidy, in devDependencies",
      "  packages/c: a, in dependencies, one of ours: its row in PACKAGE_RULES is written by hand, and somebody who isn't the builder says yes to it",
      "a package's entry, by itself:",
      `  packages/c: ${TWO}, as ./made`,
      "names an entry gives now, since something outside uses them:",
      "  packages/c: one",
      "  packages/c: two, used by tests alone: should those tests move too?",
      ...next,
    ]);
  });

  it("says each row that went, and each rule once with all that leave it", () => {
    // Arrange
    const rule = { file: "oxlint.config.ts", line: 9, covers: "packages/a/**" };

    // Act
    const said = movedPrints({
      rows: [
        { list: "x.approved.json", file: ONE, to: TWO, most: 3 },
        { list: "y.approved.json", file: ONE, to: TWO, most: null },
      ],
      rules: [
        { ...rule, only: "the-old-place", moved: TWO },
        { ...rule, only: "the-old-place", moved: "packages/c/src/two.ts" },
        { ...rule, covers: "packages/c", only: "the-new-place", moved: TWO },
      ],
    });

    // Assert
    expect(said.split("\n").slice(5)).toStrictEqual([
      "rows of approved lists that went too: each is new to lists-held, so devalbo's to approve:",
      `  x.approved.json: ${ONE} is ${TWO}, at 3`,
      `  y.approved.json: ${ONE} is ${TWO}`,
      "rules that cover one place and not the other, and no check says so:",
      `  oxlint.config.ts:9: packages/a/** had, and doesn't now: ${TWO}, packages/c/src/two.ts`,
      `  oxlint.config.ts:9: packages/c has now, and didn't: ${TWO}`,
    ]);
  });
});

describe("a rename's report", () => {
  it("has its command as it was asked, and each key of a schema", () => {
    // Act
    const said = renamedPrints({
      asked: { ...RENAMED.asked, of: "K", withSchemaKeys: true },
      saving: "writes",
      schemaKeys: [{ file: ONE, line: 4 }],
    });

    // Assert
    expect(said).toBe(
      lines(
        `pnpm codemod rename --file ${ONE} --name K.a --to b --with-schema-keys --write`,
        "changed 1 place in 1 file",
        `  ${ONE}: 1`,
        "keys of a schema: what's written has the new name from here on, and what was kept under the old one isn't read:",
        `  ${ONE}:4`,
      ),
    );
  });

  it("says what may compile first, whatever order it's found in", () => {
    // Act
    const said = renamedPrints({
      mentions: ["text", "string", "comment", "key", "by-place", "own-index"].map((where, at) => ({
        file: ONE,
        line: at + 1,
        in: where,
      })),
    });

    // Assert
    expect(said).toBe(
      lines(
        `pnpm codemod rename --file ${ONE} --name a --to b`,
        "would change 1 place in 1 file",
        `  ${ONE}: 1`,
        "left as they are, and may well compile, so look at each of these:",
        `  ${ONE}:2: in a string`,
        `  ${ONE}:4: a key of an object with no type written, whose value may be lost`,
        `  ${ONE}:5: a path worked out from where the file is`,
        `  ${ONE}:6: from its own package's index, which gives this file in turn: take it from the file that has it`,
        "left as they are, in words:",
        `  ${ONE}:1: in its text`,
        `  ${ONE}:3: in a comment`,
      ),
    );
  });
});

const PLACES = [{ file: ONE, line: 2 }];
const REFUSALS = [
  { refusal: { refused: "no-such-name", file: ONE }, says: [`codemod: ${ONE} has no such name`] },
  { refusal: { refused: "no-such-package", to: TWO }, says: [`${TWO} is in no package`] },
  {
    refusal: { refused: "name-taken", places: PLACES },
    says: ["means something else", `${ONE}:2`],
  },
  {
    refusal: { refused: "a-schemas-key", places: PLACES },
    says: ["a key of a schema", `${ONE}:2`, "--with-schema-keys goes on"],
  },
  { refusal: { refused: "is-an-entry", files: [ONE] }, says: ["package's exports", ONE] },
  {
    refusal: {
      refused: "reaches-back",
      imports: [
        { file: ONE, line: 1, reaches: "packages/a/src/x.ts" },
        { file: ONE, line: 1, reaches: "packages/a/src/y.ts" },
        { file: ONE, line: 3, reaches: "packages/a/src/x.ts" },
      ],
    },
    says: [
      "2 imports in 1 file reach back",
      `${ONE}:1  packages/a/src/y.ts`,
      "move those files too",
    ],
  },
  {
    refusal: {
      refused: "already-there",
      files: [
        { file: ONE, inGit: true },
        { file: TWO, inGit: false },
      ],
    },
    says: [
      `  ${ONE}\n`,
      `  ${TWO}: git doesn't have it, so a run that was stopped may have left it`,
    ],
  },
  {
    refusal: {
      refused: "cant-be-given",
      places: ["taken-whole", "by-default", "for-its-effect", "in-tests-or-bin"].map((why) => ({
        file: ONE,
        line: 2,
        why,
      })),
    },
    says: ["by * as or import()", "a default", "its effect alone", "from tests/ or bin/"],
  },
  {
    refusal: { refused: "another-is-running", note: "node_modules/x", running: true },
    says: ["another move or rename is running here", "run this again once it's ended"],
  },
  {
    refusal: { refused: "another-is-running", note: "node_modules/x", running: false },
    says: ["was stopped before it ended", "have git put back", "then take the note away"],
  },
];

describe("a refusal's words", () => {
  it.each(REFUSALS)("say why, and what to do: $refusal.refused", ({ refusal, says }) => {
    // Act
    const said = movingRefusalSaid(movingRefusedSchema.parse(refusal)).join("\n");

    // Assert
    expect(says.filter((each) => !said.includes(each))).toStrictEqual([]);
  });
});

describe("what either's refused for, as every codemod is", () => {
  it("says how these two are typed, where it was typed wrongly", () => {
    // Act
    const said = movingRefusalSaid(
      codemodRefusedSchema.parse({ refused: "asked-wrongly", because: "it's half typed" }),
    );

    // Assert
    expect(said).toStrictEqual([
      "codemod: it's half typed",
      expect.stringContaining("usage: pnpm codemod move --from"),
      expect.stringContaining("usage: pnpm codemod rename --file"),
    ]);
  });

  it("says what isn't committed as the others do", () => {
    // Act
    const said = movingRefusalSaid(
      codemodRefusedSchema.parse({ refused: "not-committed", files: [ONE] }),
    );

    // Assert
    expect(said).toStrictEqual([expect.stringContaining("not committed"), `  ${ONE}`]);
  });
});
