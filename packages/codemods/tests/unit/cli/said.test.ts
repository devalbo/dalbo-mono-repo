import { describe, expect, it } from "vitest";
import { refusalSaid, reportSaid } from "#src/cli/said.ts";
import { codemodRefusedSchema, codemodReportSchema } from "#src/codemod.contract.ts";

/** What a run prints (slice-064a). */

const A = "packages/a/x.test.ts";
const B = "packages/a/y.test.ts";
const NOTHING = { changed: [], left: [], names: [], grown: [] };

const reported = (report: Parameters<typeof codemodReportSchema.parse>[0]) =>
  reportSaid(codemodReportSchema.parse(report));
const refused = (refusal: Parameters<typeof codemodRefusedSchema.parse>[0]) =>
  refusalSaid(codemodRefusedSchema.parse(refusal));

const strictEqual = { codemod: "strict-equal", under: ["packages/a", "packages/b"] };
const awaitAlone = {
  codemod: "await-alone",
  under: ["packages/a"],
  longestFunction: { most: 50, tellFrom: 49 },
  longestFile: { most: 300, tellFrom: 294 },
};

/** One of each reason a place is left. */
const LEFT = [
  { why: "order", before: "own(1)" },
  { why: "no-name", called: "run" },
  { why: "no-name", called: "read" },
  { why: "no-name", called: "read" },
  { why: "no-name", called: null },
  { why: "not-always-a-promise" },
  { why: "negated" },
  { why: "not-every-call", because: "it's given to map" },
  { why: "call-outside", file: B },
].map((each, at) => ({ file: A, line: at + 1, left: each }));

const LEFT_SAID = [
  `  ${A}:1: it would run before own(1)`,
  `  ${A}:2: no name for what run gives`,
  `  ${A}:3: no name for what read gives`,
  `  ${A}:4: no name for what read gives`,
  `  ${A}:5: no name for it`,
  `  ${A}:6: what's awaited isn't always a promise`,
  `  ${A}:7: after .not, where strict is easier to pass`,
  `  ${A}:8: it's given to map`,
  `  ${A}:9: a call that needs it is in ${B}, which --under hasn't`,
];

describe("a report's words", () => {
  it("begin with a command that makes the run again", () => {
    // Arrange, Act
    const said = reported({ ...NOTHING, asked: strictEqual, saving: "writes" });

    // Assert
    expect(said).toStrictEqual([
      "pnpm codemod strict-equal --under packages/a --under packages/b --write",
      "changed 0 places in 0 files, and left 0",
    ]);
  });

  it("have each file changed, each place left and why, the names, and what's grown long", () => {
    // Arrange, Act
    const said = reported({
      asked: awaitAlone,
      saving: "only-says",
      changed: [{ file: A, places: 1 }],
      left: LEFT,
      names: [
        { called: "cli", given: "ran", times: 2 },
        { called: null, given: "text", times: 1 },
      ],
      grown: [
        { file: A, functionAt: 7, lines: 51 },
        { file: B, functionAt: null, lines: 299 },
      ],
    });

    // Assert
    expect(said).toStrictEqual([
      "pnpm codemod await-alone --under packages/a --longest-function 50,49 --longest-file 300,294",
      "would change 1 place in 1 file, and left 9",
      `  ${A}: 1`,
      "left for a person:",
      ...LEFT_SAID,
      "names given, by function:",
      "  cli gives ran: 2",
      "  (no function) gives text: 1",
      "left for want of a name, by function:",
      "  read: 2",
      "  run: 1",
      "as long as they may be, or near it: split these first:",
      `  ${A}:7: a function of 51 lines`,
      `  ${B}: 299 lines`,
    ]);
  });
});

describe("a refusal's words", () => {
  it.each([
    [{ refused: "no-source", under: "packages/a" }, ["codemod: no source file under packages/a"]],
    [
      { refused: "not-committed", files: [A, B] },
      [
        "codemod: nothing's changed, since these have changes not committed, or git doesn't know them:",
        `  ${A}`,
        `  ${B}`,
      ],
    ],
    [
      { refused: "cant-ask", said: "git status failed (exit 128): it broke" },
      ["codemod: git status failed (exit 128): it broke"],
    ],
    [
      { refused: "unreadable", files: [A] },
      ["codemod: nothing's changed, since these can't be read as TypeScript:", `  ${A}`],
    ],
  ])("say what to put right: %j", (refusal, lines) => {
    // Arrange, Act, Assert
    expect(refused(refusal)).toStrictEqual(lines);
  });

  it("have how it's typed, where it was typed wrongly", () => {
    // Arrange, Act
    const said = refused({ refused: "asked-wrongly", because: "one at a time" });

    // Assert
    expect(said.join("\n")).toMatch(
      /^codemod: one at a time\nusage: pnpm codemod expect-resolves\|strict-equal\|/u,
    );
  });
});
