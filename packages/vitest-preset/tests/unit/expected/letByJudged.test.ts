import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  type ErrorKept,
  nothingBuiltSchema,
  type TaggedEnd,
  taggedRanSchema,
} from "#src/expected/letBy.contract.ts";
import {
  atTheRunsEnd,
  broughtBySchema,
  endOf,
  letBy,
  NothingBuiltError,
} from "dalbo-vitest-preset";

/** slice-041: how a tagged row's end is judged, by the plain functions. By cl-rv1, who doesn't build it. */

const JUJUTSU = nothingBuiltSchema.parse({ what: "jujutsu's package", broughtBy: "item-404" });
const ITEM = broughtBySchema.parse("item-404");
const OTHER_ITEM = broughtBySchema.parse("item-405");
const thrown = () => new NothingBuiltError(JUJUTSU);
/** With more said after its words, its fields kept. */
const addedTo = (): ErrorKept => {
  const error = thrown();
  error.message += "\n\nand another store differs";
  return error;
};
/** With a field of that name that isn't one of ours, which no type of ours lets be written. */
const misnamed = (): ErrorKept => {
  const error = new Error(thrown().message);
  Reflect.set(error, "nothingBuilt", "yes");
  return error;
};
/** As quickpickle keeps it: the step's words before its own. */
const atAStep = () => {
  const error = thrown();
  error.message = `Given a jujutsu repo (#4)\n${error.message}`;
  return error;
};
type Ran = z.input<typeof taggedRanSchema>;
const ranAs = (given: Partial<Omit<Ran, "mark">>, by?: Ran["tag"]) =>
  taggedRanSchema.parse({
    test: "a",
    tag: "item-404",
    state: "skipped",
    ...given,
    mark: by === undefined ? null : { letBy: by },
  });

describe("endOf", () => {
  it.each([
    ["no error", [], { is: "passed" }],
    ["the error as thrown", [thrown()], { is: "nothing-built", found: JUJUTSU }],
    ["a step's words before it", [atAStep()], { is: "nothing-built", found: JUJUTSU }],
    ["another beside it", [atAStep(), new Error("the stores differ")], { is: "other" }],
    ["another before it", [new Error("the stores differ"), atAStep()], { is: "other" }],
    ["the same twice", [thrown(), thrown()], { is: "other" }],
    ["its words alone", [new Error(thrown().message)], { is: "other" }],
    ["words added after it", [addedTo()], { is: "other" }],
    ["a field that isn't one", [misnamed()], { is: "other" }],
  ])("%s", (_name, errors, wanted) => {
    // Act
    const end = endOf(errors);

    // Assert
    expect(end).toStrictEqual(wanted);
  });
});

type Judged = readonly [
  name: z.input<typeof taggedRanSchema>["test"],
  end: TaggedEnd,
  wanted: ReturnType<typeof letBy>["is"],
];
const JUDGED: readonly Judged[] = [
  ["what the tag names", { is: "nothing-built", found: JUJUTSU }, "let-by"],
  [
    "what another item brings",
    { is: "nothing-built", found: { ...JUJUTSU, broughtBy: OTHER_ITEM } },
    "as-it-ended",
  ],
  ["another fault", { is: "other" }, "as-it-ended"],
  ["none", { is: "passed" }, "passes-now"],
];

describe("letBy", () => {
  it.each(JUDGED)("%s", (_name, end, wanted) => {
    // Act
    const answer = letBy(ITEM, end);

    // Assert
    expect(answer.is).toBe(wanted);
  });
});

describe("atTheRunsEnd", () => {
  it("counts by the mark, in the order of what's waited for", () => {
    // Arrange
    const ran = [
      ranAs({ tag: "slice-020" }, "slice-020"),
      ranAs({ tag: "item-405" }, "item-405"),
      ranAs({}, "item-404"),
      ranAs({}, "item-404"),
      ranAs({ state: "failed" }),
    ];

    // Act
    const { waiting, unjudged } = atTheRunsEnd(ran);

    // Assert
    expect(waiting).toStrictEqual([
      { broughtBy: "item-404", tests: 2 },
      { broughtBy: "item-405", tests: 1 },
      { broughtBy: "slice-020", tests: 1 },
    ]);
    expect(unjudged).toStrictEqual([]);
  });

  it("gives each that passed or skipped itself, and never one that failed", () => {
    // Arrange
    const passed = ranAs({ test: "passed", state: "passed" });
    const skipped = ranAs({ test: "skipped" });

    // Act
    const { waiting, unjudged } = atTheRunsEnd([passed, ranAs({ state: "failed" }), skipped]);

    // Assert
    expect(unjudged).toStrictEqual([passed, skipped]);
    expect(waiting).toStrictEqual([]);
  });
});
