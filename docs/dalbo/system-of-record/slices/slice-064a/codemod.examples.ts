const under = ["packages/facts/tests"];
const file = "packages/facts/tests/unit/a.test.ts";
const resolves = { codemod: "expect-resolves", under };
const awaits = {
  codemod: "await-alone",
  under,
  longestFunction: { most: 50, tellFrom: 40 },
  longestFile: { most: 300, tellFrom: 270 },
};
const left = { file, line: 12, left: { why: "no-name", called: "cli" } };

const report = { asked: resolves, saving: "writes", changed: [], left: [], names: [], grown: [] };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  codemodNameSchema: { takes: ["await-alone", "strict-equal"], refuses: ["move-file", ""] },
  codeNameSchema: { takes: ["ran", "$", "_a1"], refuses: ["", "1st", "a-b", "a.b"] },
  codeLineSchema: { takes: [1, 40], refuses: [0, 1.5] },
  placeCountSchema: { takes: [1], refuses: [0] },
  savingSchema: { takes: ["only-says", "writes"], refuses: ["dry-run"] },
  codemodAskedSchema: {
    takes: [resolves, awaits],
    refuses: [
      { ...resolves, under: [] },
      { ...resolves, longestFile: awaits.longestFile },
      { codemod: "await-alone", under },
    ],
  },
  definedInSchema: {
    takes: [{ is: "package", package: "dalbo-brands" }],
    refuses: [{ is: "file" }],
  },
  codemodsFileSchema: {
    takes: [
      { names: [], pure: [] },
      {
        names: [{ called: "cli", gives: "ran" }],
        pure: [
          {
            called: "text",
            definedIn: { is: "file", file: "packages/x/tests/text.ts" },
            why: "it brands",
          },
        ],
      },
    ],
    refuses: [{ names: [] }, { names: [], pure: [{ called: "text", why: "it brands" }] }],
  },
  nameChosenSchema: {
    takes: [{ called: "readFile", given: "text", times: 81 }],
    refuses: [{ called: "readFile", given: "text", times: 0 }],
  },
  grownSchema: {
    takes: [
      { file, functionAt: 3, lines: 54 },
      { file, functionAt: null, lines: 310 },
    ],
    refuses: [{ file, lines: 54 }],
  },
  leftWhySchema: {
    takes: [
      { why: "order", before: "opened(…)" },
      { why: "no-name", called: null },
      { why: "not-always-a-promise" },
      { why: "negated" },
      { why: "call-outside", file },
      { why: "not-every-call", because: "passed as a value" },
    ],
    refuses: [{ why: "order" }, { why: "no-name" }, { why: "other" }],
  },
  leftSchema: {
    takes: [left],
    refuses: [
      { ...left, line: 0 },
      { file, line: 12 },
    ],
  },
  codemodReportSchema: {
    takes: [
      { ...report, saving: "only-says", changed: [{ file, places: 3 }] },
      { ...report, asked: awaits, left: [left] },
    ],
    refuses: [{ ...report, changed: [{ file, places: 0 }] }],
  },
  codemodRefusedSchema: {
    takes: [
      { refused: "asked-wrongly", because: "codemods.json: a pure row has no why" },
      { refused: "no-source", under: "docs" },
      { refused: "not-committed", files: [file] },
      { refused: "unreadable", files: [file] },
    ],
    refuses: [{ refused: "not-committed", files: [] }, { refused: "crashed" }],
  },
  codemodExitSchema: { takes: [0, 2], refuses: [1] },
};
