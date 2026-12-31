import { describe, expect, it } from "vitest";
import { shortNameSchema } from "#src/commands/planning/planLines.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { branchNameSchema } from "dalbo-facts";
import { errorOf, plainError } from "#tests/helpers/plainError.ts";
import { asked, CLANKER, DEVALBO, id, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { path, seedBoth } from "#tests/helpers/fakeContext.ts";
import { sliceStartedOnBranchFact } from "dalbo-facts/shared-test";
import { MAIN_HEAD, PLAN, refused, start, starting } from "#tests/helpers/sliceStarting.ts";

/**
 * A start run again (slice-003a1, Design 5; backlog item 56, closed): a start refused, nothing
 * written, finishes when it's run again (V12); one whose plan couldn't be written writes it when
 * it's run again (V13); a held start is the run's own only when the same author gives the same
 * branch, start, plan and source (V14); and its plan file and branch, there already, are its own
 * (B6). The scenarios are `@e2e` (D1 at 3.2): these are their cases on the fake.
 */

const BRANCH = "slice-001-plan-the-start";
const PLAN_FILE = `/repo/docs/dalbo/plans/${BRANCH}.md`;
const FIRST_LINE = `slice-001 started already, at 2026-12-05T23:00:01.000Z, with docs/dalbo/plans/${BRANCH}.md on ${BRANCH}`;
const ADVICE = "a slice starts once: pnpm dalbo slices says how its branch stands";

/** slice-001 added and started on `fake`, the start's result. */
const startedOn = async (fake: ReturnType<typeof starting>) => {
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
  return startSlice(fake.ctx, IN_REPO, WRITE, start({}));
};

/** Each fact written, by type, and whether the store took it new. */
const writtenOf = (result: Awaited<ReturnType<typeof startSlice>>) =>
  result.success ? result.data.signed.map(({ fact, written }) => [fact.type, written]) : null;

/** The `planned` facts `fake`'s stores hold, removed: the start's second fact gone. */
const plannedGone = (fake: ReturnType<typeof starting>): void => {
  for (const rows of [fake.rows.sqlite, fake.rows.evolu]) {
    for (const [key, row] of rows) {
      if (row.fact.type === "sliceStateSet") {
        rows.delete(key);
      }
    }
  }
};

type Setup = NonNullable<Parameters<typeof starting>[0]>;

describe("slice start refused, nothing written, then run again (V12, item 56)", () => {
  it.each<readonly [Setup["store"], Setup]>([
    ["sqlite", { store: "sqlite" }],
    ["evolu", { store: "evolu", failing: "evolu" }],
    ["parity", { failing: "evolu" }],
  ])("in %s: refused, then the same start finishes", async (_kind, setup) => {
    // Arrange
    // The start's second fact refused, once: the add, one fact, is taken.
    const fake = starting({ ...setup, failAtFact: 2, failTimes: 1 });

    // Act, Assert
    await expect(startedOn(fake)).resolves.toMatchObject({ error: { code: "STORE_WRITE_FAILED" } });
    expect(fake.files.has(PLAN_FILE)).toBe(false);

    // Act
    const again = await startSlice(fake.ctx, IN_REPO, WRITE, start({}));

    // Assert
    expect(writtenOf(again)).toStrictEqual([
      ["sliceStartedOnBranch", true],
      ["sliceStateSet", true],
    ]);
    expect(fake.files.has(PLAN_FILE)).toBe(true);
    expect(fake.startsAsked).toHaveLength(1);
  });
});

describe("slice start whose plan couldn't be written, run again (V13)", () => {
  it("writes the plan and asks for the branch, writing no fact twice", async () => {
    // Arrange
    const readOnly = ["/repo/docs/dalbo/plans"];
    const fake = starting({ readOnly });

    // Act, Assert
    await expect(startedOn(fake)).resolves.toMatchObject({ error: { code: "PLAN_WRITE_FAILED" } });

    // Arrange
    readOnly.splice(0);

    // Act
    const again = await startSlice(fake.ctx, IN_REPO, WRITE, start({}));

    // Assert
    expect(writtenOf(again)).toStrictEqual([
      ["sliceStartedOnBranch", false],
      ["sliceStateSet", false],
    ]);
    expect(fake.files.get(PLAN_FILE)).toMatch(/^# slice-001: /u);
    expect(fake.startsAsked).toMatchObject([{ branch: BRANCH, made: false }]);
  });
});

describe("slice start run again: the held start the run's own, or SLICE_STARTED (V14)", () => {
  it("refuses another author's start, saying whose", async () => {
    // Arrange
    const fake = starting({});
    await startedOn(fake);
    fake.files.delete(PLAN_FILE);

    // Act
    const result = await startSlice(fake.ctx, IN_REPO, { ...WRITE, author: CLANKER }, start({}));

    // Assert
    expect(plainError(errorOf(result))).toStrictEqual({
      code: "SLICE_STARTED",
      message: `${FIRST_LINE}\nthis run's author is clanker-d-albo-1, not devalbo\n${ADVICE}`,
    });
  });

  it("refuses a start held with no author, saying so", async () => {
    // Arrange
    const fake = starting({});
    await startedOn(fake);
    for (const rows of [fake.rows.sqlite, fake.rows.evolu]) {
      for (const [key, row] of rows) {
        rows.set(key, { ...row, author: null });
      }
    }

    // Act, Assert
    const refusal = await refused(fake, {});
    expect(refusal?.message).toContain("this run's author is devalbo, not none");
  });
});

describe("slice start run again: each field the held start's, or SLICE_STARTED (V14)", () => {
  // The plan's path follows from the branch, so it differs only with it.
  it.each([
    [
      "branch",
      { short: shortNameSchema.parse("other") },
      "branch is slice-001-other, not slice-001-plan-the-start",
    ],
    ["plan's hash", { planFrom: path("/repo/plans/changed.md") }, "plan's hash is "],
    [
      "plan's source",
      { planFrom: path("/repo/plans/copy.md") },
      "plan's source is plans/copy.md, not plans/new.md",
    ],
  ])("refuses a start whose %s differs", async (_field, again, said) => {
    // Arrange
    const fake = starting({
      more: { "/repo/plans/changed.md": `${PLAN}more\n`, "/repo/plans/copy.md": PLAN },
    });
    await startedOn(fake);
    fake.files.delete(PLAN_FILE);

    // Act
    const result = await refused(fake, again);

    // Assert
    expect(result?.code).toBe("SLICE_STARTED");
    expect(result?.message).toContain(`${FIRST_LINE}\nthis run's ${said}`);
    expect(result?.message).toMatch(new RegExp(`\n${ADVICE}$`, "u"));
  });

  it("refuses a start whose branch to start on differs, for a subslice", async () => {
    // Arrange
    const fake = starting({ branches: { main: MAIN_HEAD, other: MAIN_HEAD } });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    const sub = { slice: id("slice-001a"), onto: branchNameSchema.parse("main") };
    await startSlice(fake.ctx, IN_REPO, WRITE, start(sub));
    fake.files.delete("/repo/docs/dalbo/plans/slice-001a-plan-the-start.md");

    // Act
    const result = await refused(fake, { ...sub, onto: branchNameSchema.parse("other") });

    // Assert
    expect(result?.message).toContain("this run's branch to start on is other, not main");
  });
});

describe("slice start run again over a held start with no plan, as dalbo doesn't write one", () => {
  it("says the held start had no plan, and that this run's plan isn't its none", async () => {
    // Arrange
    const fake = starting({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    const held = sliceStartedOnBranchFact({
      sliceBranchName: BRANCH,
      docLocation: null,
      docBlob: null,
      planDraftedIn: null,
      atTime: "2026-12-05T23:00:01.000Z",
    });
    seedBoth(fake.rows, held, DEVALBO);

    // Act, Assert
    const refusal = await refused(fake, {});
    expect(refusal?.message).toBe(
      `slice-001 started already, at 2026-12-05T23:00:01.000Z, with no plan on ${BRANCH}\nthis run's plan's path is docs/dalbo/plans/${BRANCH}.md, not none\n${ADVICE}`,
    );
  });
});

describe("slice start run again: its own plan file and branch, there already (B6)", () => {
  it("keeps its plan file, the same text, and writes the fact missing", async () => {
    // Arrange
    const fake = starting({});
    await startedOn(fake);
    plannedGone(fake);

    // Act
    const again = await startSlice(fake.ctx, IN_REPO, WRITE, start({}));

    // Assert
    expect(writtenOf(again)).toStrictEqual([
      ["sliceStartedOnBranch", false],
      ["sliceStateSet", true],
    ]);
    expect(fake.startsAsked).toHaveLength(2);
  });

  it("refuses another text at its plan's path, PLAN_EXISTS", async () => {
    // Arrange
    const fake = starting({});
    await startedOn(fake);
    plannedGone(fake);
    fake.files.set(PLAN_FILE, "someone's own\n");

    // Act, Assert
    await expect(refused(fake, {})).resolves.toStrictEqual({
      code: "PLAN_EXISTS",
      message: `docs/dalbo/plans/${BRANCH}.md is in the working copy already, not slice-001's plan as it started\nmove it aside, then run it again`,
    });
  });
});

describe("slice start run again: its branch there already (B6)", () => {
  it("switches to its branch, made already", async () => {
    // Arrange
    const first = starting({ readOnly: ["/repo/docs/dalbo/plans"] });
    await startedOn(first);
    const fake = starting({ branches: { main: MAIN_HEAD, [BRANCH]: MAIN_HEAD } });
    for (const [key, row] of first.rows.sqlite) fake.rows.sqlite.set(key, row);
    for (const [key, row] of first.rows.evolu) fake.rows.evolu.set(key, row);

    // Act, Assert
    const started = await startSlice(fake.ctx, IN_REPO, WRITE, start({}));
    expect(started.success).toBe(true);
    expect(fake.startsAsked).toMatchObject([{ branch: BRANCH, made: true }]);
  });
});
