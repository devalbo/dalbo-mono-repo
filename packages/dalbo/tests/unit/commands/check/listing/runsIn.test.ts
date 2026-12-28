import { describe, expect, it } from "vitest";
import { beforeSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { isCommitsPass, runsIn } from "#src/commands/check/listing/runsIn.ts";
import { runListedSchema } from "#src/commands/check/runsListed.contract.ts";
import { runBegan, runEnded } from "#tests/helpers/across/checks/checksTold.ts";

/** The runs a log has, and which is a commit's pass (slice-003a4, Designs 3 and 12). */

const REVIEW = beforeSchema.parse("review");
const OTHER = "f0WdTq0aXb1cD2eF3gH4iJ";

describe("a log's runs", () => {
  it("are listed newest first, by when each began and not by where its line is", () => {
    // Arrange
    const later = runBegan({ run: OTHER, at: "2026-12-28T02:15:00.000Z" });

    // Act
    const [first, second] = runsIn([later, runBegan({}), runEnded({})]);

    // Assert
    expect(first).toMatchObject({ run: OTHER, how: { is: "no-end-recorded" }, endRecorded: false });
    expect(second).toMatchObject({ how: { is: "passed", partial: false }, endRecorded: true });
  });
});

describe("each run listed", () => {
  it.each([
    { which: "ended", lines: [runBegan({}), runEnded({})] },
    { which: "with no end", lines: [runBegan({ before: null, cache: null })] },
  ])("is as the contract has it: one $which", ({ lines }) => {
    // Act
    const runs = runsIn(lines);

    // Assert
    expect(runs).toHaveLength(1);
    expect(runs.map((run) => runListedSchema.parse(run))).toStrictEqual(runs);
  });

  it("says when it began, and when it ended where that's known", () => {
    // Arrange
    const began = "2026-12-28T02:14:00.000Z";
    const endedAt = "2026-12-28T02:25:00.000Z";

    // Act
    const [ended] = runsIn([runBegan({ at: began }), runEnded({ at: endedAt })]);
    const [going] = runsIn([runBegan({ at: began })]);

    // Assert
    expect(ended).toMatchObject({ began, endedAt });
    expect(going).toMatchObject({ began, endedAt: null });
  });

  it.each([
    { tree: "as-committed", lines: [runBegan({}), runEnded({})] },
    { tree: "not-committed", lines: [runBegan({ filesUncommitted: true }), runEnded({})] },
    { tree: "moved", lines: [runBegan({}), runEnded({ treeMoved: true })] },
    { tree: "not-known", lines: [runBegan({})] },
  ])("say what they were run on: $tree", ({ tree, lines }) => {
    // Act, Assert
    expect(runsIn(lines)).toMatchObject([{ tree }]);
  });
});

describe("a run", () => {
  it.each([
    { cache: "none", began: runBegan({ cache: "none" }) },
    { cache: "allowed", began: runBegan({ cache: "allowed" }) },
  ])("is its commit's pass, its cache $cache", ({ began }) => {
    // Act
    const passes = runsIn([began, runEnded({})]).map((run) => isCommitsPass(run, REVIEW));

    // Assert
    expect(passes).toStrictEqual([true]);
  });

  it.each([
    { why: "another step's", lines: [runBegan({ before: "next-edit" }), runEnded({})] },
    { why: "of no step", lines: [runBegan({ before: null }), runEnded({})] },
    { why: "never ended", lines: [runBegan({})] },
    { why: "in part", lines: [runBegan({}), runEnded({ how: { is: "passed", partial: true } })] },
    { why: "failed", lines: [runBegan({}), runEnded({ how: { is: "disagrees", why: "it did" } })] },
    { why: "on files not committed", lines: [runBegan({ filesUncommitted: true }), runEnded({})] },
    { why: "on files that moved", lines: [runBegan({}), runEnded({ treeMoved: true })] },
    {
      why: "by a cache its step can't",
      lines: [runBegan({ cache: "not-for-this-step" }), runEnded({})],
    },
    { why: "by a cache nobody told of", lines: [runBegan({ cache: null }), runEnded({})] },
  ])("isn't, where it's $why", ({ lines }) => {
    // Act
    const passes = runsIn(lines).map((run) => isCommitsPass(run, REVIEW));

    // Assert
    expect(passes).toStrictEqual([false]);
  });
});
