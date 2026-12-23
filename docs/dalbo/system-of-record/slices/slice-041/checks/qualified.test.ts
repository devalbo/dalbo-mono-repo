import { describe, expect, it } from "vitest";
import { type Came, runOf } from "./qualifiedRepo.ts";

/**
 * QUAL-01 (slice-041): a scenario tagged `not-built:` a slice is let by only while its failing `Then` found `not built`,
 * of that slice. By a real run, since what Vitest then does is what matters; each scenario twice, once a project.
 */

const TAG = "@not-built:slice-020";
const NEXT = "dalbo: NOT_BUILT: next isn't built yet: dalbo's slice-020 brings it";
const answering = (...lines: readonly string[]) =>
  ["When the program answers:", `  """`, ...lines.map((line) => `  ${line}`), `  """`].join("\n");

type Row = readonly [name: string, tag: string, steps: readonly string[]];
const scenario = ([name, tag, steps]: Row): string =>
  [tag, `Scenario: ${name}`, ...steps].filter((line) => line !== "").join("\n");
const featureOf = (rows: readonly Row[]): string =>
  `Feature: a\n${rows.map((row) => scenario(row)).join("\n")}\n`;

const NOT_BUILT = `When its WAITS FOR says "not built"`;
const WANTED = `Then its WAITS FOR is "-"`;

const LET_BY: readonly Row[] = [
  ["a cell of the slice's column", TAG, ["Given a start", NOT_BUILT, WANTED]],
  [
    "at an And after a Then",
    TAG,
    [
      NOT_BUILT,
      `And its STATE says "building"`,
      `Then its STATE is "building"`,
      `And its WAITS FOR is "-"`,
    ],
  ],
  ["a command's whole answer", TAG, [answering(NEXT), `Then it answers "slice-001"`]],
  [
    "another slice, its own column",
    "@not-built:slice-002c",
    [`When its APPROVED says "not built"`, `Then its APPROVED is "devalbo"`],
  ],
];

const FAILED: readonly Row[] = [
  [
    "another slice's column",
    TAG,
    [`When its APPROVED says "not built"`, `Then its APPROVED is "-"`],
  ],
  ["a column no slice brings", TAG, [`When its ORDER says "not built"`, `Then its ORDER is "1"`]],
  ["a column that is built", TAG, [`When its STATE says "not built"`, `Then its STATE is "-"`]],
  [
    "another column wrong, the slice's own not built",
    TAG,
    [NOT_BUILT, `And its STATE says "planned"`, `Then its STATE is "building"`],
  ],
  ["a cell that says more", TAG, [`When its WAITS FOR says "not built yet"`, WANTED]],
  ["a cell wrong otherwise", TAG, [`When its WAITS FOR says "slice-001"`, WANTED]],
  ["at its Given", TAG, ["Given a start that needs WAITS FOR", WANTED]],
  ["at its When", TAG, ["When the program crashes", WANTED]],
  ["a row not there", TAG, [NOT_BUILT, "Then the row is read, and isn't there"]],
  ["an error that only says so", TAG, [NOT_BUILT, "Then an error only says so"]],
  ["a Then timed out", TAG, [NOT_BUILT, "Then it waits for ever"]],
  ["what another hook found", TAG, ["Given another hook will find a fault", NOT_BUILT, WANTED]],
  [
    "what another hook added to the step's error",
    TAG,
    ["Given another hook will add to what the step says", NOT_BUILT, WANTED],
  ],
  [
    "an answer that names another slice",
    TAG,
    [answering(NEXT.replace("slice-020", "slice-002c")), `Then it answers "slice-001"`],
  ],
  ["an answer with more than its line", TAG, [answering(NEXT, "slice-001"), `Then it answers "-"`]],
  ["another refusal", TAG, [answering("dalbo: STORE_BUSY: held"), `Then it answers "slice-001"`]],
  ["with no tag", "", [NOT_BUILT, WANTED]],
];

const named = (came: readonly Came[], name: string): readonly Came[] =>
  came.filter(({ title }) => title.startsWith(`Scenario: ${name}`));

describe("a tagged scenario that fails as it says", () => {
  const whole = runOf(
    featureOf([
      ...LET_BY,
      ["that waits for something else", "@blocked-by:slice-002e", ["Given a start"]],
      ["built, with no tag", "", [`When its STATE says "-"`, `Then its STATE is "-"`]],
    ]),
  );

  it.each(LET_BY)("is let by: %s", (name) => {
    expect(named(whole.came, name).map(({ out }) => out)).toEqual(["let by", "let by"]);
  });

  it("leaves the run passing, and the others as they were", () => {
    expect(whole.exit, whole.printed).toBe(0);
    expect(named(whole.came, "built, with no tag").map(({ out }) => out)).toEqual([
      "passed",
      "passed",
    ]);
  });

  it("is counted at the run's end, by slice, once a scenario, and not with the blocked ones", () => {
    const counts = whole.printed.split("\n").filter((line) => line.includes("not built yet, and"));
    expect(counts).toHaveLength(1);
    expect(counts[0]).toContain("not built yet, and failing as they say: ");
    expect(counts[0]).toContain("3 for slice-020");
    expect(counts[0]).toContain("1 for slice-002c");
    expect(counts[0]).not.toContain("slice-002e");
  });
});

describe("any other failure of one", () => {
  const whole = runOf(featureOf(FAILED));

  it.each(FAILED)("fails: %s", (name) => {
    expect(named(whole.came, name).map(({ out }) => out)).toEqual(["failed", "failed"]);
  });

  it("fails the run, and none is counted", () => {
    expect(whole.exit).toBe(1);
    expect(whole.printed).not.toContain("failing as they say: 1");
  });

  it("says what the other hook added", () => {
    // Added to the step's own error, since quickpickle drops what a hook throws once a step has failed.
    expect(whole.printed).toContain("and another store differs");
  });
});

describe("one that passes", () => {
  const whole = runOf(featureOf([["built now", TAG, [`When its WAITS FOR says "-"`, WANTED]]]));

  it("fails, saying to take its tag off", () => {
    expect(whole.exit).toBe(1);
    expect(whole.came.map(({ out }) => out)).toEqual(["failed", "failed"]);
    expect(whole.came[0]?.said).toContain("take not-built:slice-020 off");
  });
});

describe("an Outline's rows", () => {
  const whole = runOf(`Feature: a
${TAG}
Scenario Outline: row <n>
  When its WAITS FOR says "<says>"
  Then its WAITS FOR is "-"
  Examples:
    | n   | says      |
    | one | not built |
    | two | slice-001 |
`);

  it("are each by itself", () => {
    const out = (row: string) =>
      whole.came.filter(({ title }) => title.includes(row)).map((came) => came.out);
    expect(out("row one")).toEqual(["let by", "let by"]);
    expect(out("row two")).toEqual(["failed", "failed"]);
    expect(whole.exit).toBe(1);
  });
});
