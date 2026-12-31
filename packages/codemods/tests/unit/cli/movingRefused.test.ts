import { describe, expect, it } from "vitest";
import { codemodRefusedSchema } from "#src/codemod.contract.ts";
import { movingRefusalSaid } from "#src/cli/moving/refused.ts";
import { movingRefusedSchema } from "#src/moving.contract.ts";

/** What `move` and `rename` print where they won't (slice-064b, Designs 3, 4, 7 and 11). */

const ONE = "packages/a/src/one.ts";
const TWO = "packages/c/src/one.ts";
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
        { file: TWO, line: 1, reaches: "packages/a/src/x.ts" },
      ],
    },
    says: [
      "3 imports in 2 files reach back",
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
      "codemod: nothing's changed, since a file is there already",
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
    says: [
      "codemod: nothing's changed, since these are imported from outside",
      "by * as or import()",
      "a default",
      "its effect alone",
      "from tests/ or bin/",
    ],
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
