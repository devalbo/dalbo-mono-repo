import { freeText, shownWords } from "dalbo-brands";
import { exitCodeSchema, filePathSchema } from "dalbo-facts";
import { z } from "zod";
import {
  type CheckResult,
  type CheckTold,
  checkToldSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import { type Acts, ALL_PASSED, type Does, OFFERED, resultOf, tells } from "./story.ts";

/** Each thing a scenario's checks program can do, by the words the scenario says it in (slice-003a4). */

type Told = readonly CheckTold[];

const exits = (code: 0 | 1 | 7, steps: readonly Does[]): Acts => ({
  steps: [...steps],
  exits: exitCodeSchema.parse(code),
});
const telling = (code: 0 | 1 | 7, told: Told): Acts =>
  exits(
    code,
    told.map((line) => tells(line)),
  );
const told = checkToldSchema.parse.bind(checkToldSchema);

/** The whole run's lines, one check's result given in place of its own. */
const withResult = (given: CheckResult): Told =>
  ALL_PASSED.map((line) =>
    line.is === "check-ended" && line.result.check === given.check
      ? { ...line, result: given }
      : line,
  );
const without = (gone: (line: CheckTold) => boolean): Told =>
  ALL_PASSED.filter((line) => !gone(line));

const ENDED_BADLY = told({ is: "ended", passed: false });
const failsIn = (stage: "static" | "tests", check: "naked-types" | "scenarios"): Told => {
  const failed = withResult(resultOf({ check, place: "dalbo", how: "failed" }));
  const at = failed.findIndex((line) => line.is === "stage-ended" && line.stage === stage);
  return [
    ...failed.slice(0, at),
    told({ is: "stage-ended", stage, passed: false, failed: [check] }),
    ENDED_BADLY,
  ];
};

/** Stopped in its second stage: what the first told stands, and the second's check hadn't ended. */
const STOPPED: Told = [
  ...ALL_PASSED.slice(0, 6),
  told({
    is: "check-ended",
    result: resultOf({ check: "scenarios", place: "dalbo", how: "not-known" }),
  }),
  told({ is: "stage-ended", stage: "tests", passed: false, failed: [] }),
  ENDED_BADLY,
];

const NARROWED: Told = [
  told({ is: "begins", runs: ["sizes"], leavesOut: ["naked-types", "scenarios"], cache: "none" }),
  told({ is: "stage-began", stage: "static", runs: ["sizes"] }),
  told({ is: "check-ended", result: resultOf({}) }),
  told({ is: "stage-ended", stage: "static", passed: true, failed: [] }),
  told({ is: "ended", passed: true }),
];

const staticEnds = (passed: boolean, failed: readonly ["naked-types"] | readonly []): Told =>
  ALL_PASSED.map((line) =>
    line.is === "stage-ended" && line.stage === "static" ? told({ ...line, passed, failed }) : line,
  );
type Begins = Extract<z.input<typeof checkToldSchema>, { readonly is: "begins" }>;
const beginning = (more: Partial<Begins>): Told =>
  ALL_PASSED.map((line) => (line.is === "begins" ? told({ ...line, ...more }) : line));

const writes = (path: "notes.md" | "early.md"): Does => ({
  does: "writes",
  path: filePathSchema.parse(path),
  words: shownWords("written as the checks ran"),
});
const passes = ALL_PASSED.map((line) => tells(line));
const [firstLine, ...rest] = passes;
const CLOSED: readonly Does[] = [{ does: "waits-to-be-kept" }, { does: "closes-the-log" }];
const afterFirst = (...steps: readonly Does[]): Acts =>
  exits(0, [...(firstLine === undefined ? [] : [firstLine]), ...steps, ...rest]);

const NAMED_NOT_RUN = beginning({ runs: [...OFFERED.checks, "typecheck"] });
const IN_NO_STAGE = NAMED_NOT_RUN.flatMap((line) =>
  line.is === "stage-ended" && line.stage === "static"
    ? [told({ is: "check-ended", result: resultOf({ check: "typecheck" }) }), line]
    : [line],
);
const OF_NOTHING = told({ is: "ended", passed: true });
const FAILED_YET_PASSED = withResult(resultOf({ check: "naked-types", how: "failed" }));
const UNKNOWN_YET_PASSED = withResult(resultOf({ check: "naked-types", how: "not-known" }));
/** Over the same files as `ALL_PASSED` read, by its mark. */
const SIZES_CACHED = withResult(resultOf({ fromCache: true, filesRead: "a1".repeat(32) })).map(
  (line) => (line.is === "begins" ? told({ ...line, cache: "allowed" }) : line),
);
const STORIES = {
  "passes them all": telling(0, ALL_PASSED),
  "prints as it goes, and passes them all": exits(0, [
    { does: "says", words: shownWords("sizes: 1204 files, all right") },
    ...passes,
  ]),
  "fails naked-types, in static": telling(1, failsIn("static", "naked-types")),
  "fails scenarios, in tests": telling(1, failsIn("tests", "scenarios")),
  "fails scenarios, in tests, and exits 7": telling(7, failsIn("tests", "scenarios")),
  "is stopped in tests": telling(1, STOPPED),
  "runs sizes alone, and says what it leaves out": telling(0, NARROWED),
  "passes them all, from the cache": telling(0, beginning({ cache: "allowed" })),
  "passes them all, sizes from the cache": telling(0, SIZES_CACHED),
  "passes them all, from the cache, for a step that asks for a fresh run": telling(
    0,
    beginning({ cache: "not-for-this-step" }),
  ),
  // Its word and its exit differ, or it says less than a pass.
  "says all passed, and exits 1": telling(1, ALL_PASSED),
  "tells nothing, and exits 0": exits(0, []),
  "tells nothing, and exits 1": exits(1, []),
  "names no check, and says it passed": exits(0, [
    { does: "tells", line: { is: "begins", runs: [], leavesOut: [], cache: "none" } },
    tells(OF_NOTHING),
  ]),
  "says static failed, and that it passed": telling(0, staticEnds(false, ["naked-types"])),
  "never ends tests, and says it passed": telling(
    0,
    without((line) => line.is === "stage-ended" && line.stage === "tests"),
  ),
  "names typecheck, and never runs it": telling(0, NAMED_NOT_RUN),
  "tells a line that dalbo doesn't know, and says it passed": exits(0, [
    ...passes.slice(0, 8),
    { does: "tells", line: { is: "tea-was-made" } },
    ...passes.slice(8),
  ]),
  "never says what it runs, and says it passed": telling(
    0,
    without((line) => line.is === "begins"),
  ),
  "says that it failed, and exits 0": telling(0, [...ALL_PASSED.slice(0, -1), ENDED_BADLY]),
  "passes typecheck, which no stage said it runs": telling(0, IN_NO_STAGE),
  "never says that it ended": telling(
    0,
    without((line) => line.is === "ended"),
  ),
  "says static passed, with naked-types among the failed": telling(
    0,
    staticEnds(true, ["naked-types"]),
  ),
  "says static passed, and that naked-types failed": telling(0, FAILED_YET_PASSED),
  "says static passed, and that naked-types isn't known": telling(0, UNKNOWN_YET_PASSED),
  "says static passed, and nothing of naked-types": telling(
    0,
    without((line) => line.is === "check-ended" && line.result.check === "naked-types"),
  ),
  // What moves as it runs.
  "changes a file before its first line": exits(0, [writes("early.md"), ...passes]),
  "changes a file as it runs": afterFirst(writes("notes.md")),
  "passes them all, the log closed once they've begun": afterFirst(...CLOSED),
  "passes them all, a file changed and the log closed once they've begun": exits(0, [
    ...passes.slice(0, 1),
    ...CLOSED,
    writes("notes.md"),
    ...rest,
  ]),
  "waits to go on in static, and passes them all": afterFirst({ does: "waits-to-go-on" }),
  // What ends without an end.
  "is killed in tests, and dalbo with it": exits(1, [
    ...passes.slice(0, 6),
    { does: "waits-to-be-kept" },
    { does: "kills", whom: "dalbo" },
  ]),
  "is killed in tests": exits(1, [...passes.slice(0, 6), { does: "kills", whom: "itself" }]),
};
const BY_WORDS = new Map(Object.entries(STORIES));

/** What a scenario says its checks program does, read into the steps it takes. */
export const storyNamedSchema = freeText("what a made-up checks program does").transform(
  (words, context): Acts => {
    const acts = BY_WORDS.get(words);
    if (acts !== undefined) return acts;
    context.addIssue(`no made-up checks program "${words}"`);
    return z.NEVER;
  },
);
