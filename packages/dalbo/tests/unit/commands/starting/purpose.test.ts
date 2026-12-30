import { describe, expect, it } from "vitest";
import { branchNameSchema, filePathSchema } from "dalbo-facts";
import { sliceStartedOnBranchFact } from "dalbo-facts/shared-test";
import { planTitleSchema, shortNameSchema } from "#src/commands/planning/planLines.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { type PurposeStartAsked, startPurpose } from "#src/commands/slicePurpose.ts";
import { type Fake, seedBoth } from "#tests/helpers/fakeContext.ts";
import { dataOf } from "#tests/helpers/plainError.ts";
import { asked, DEVALBO, id, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { MAIN_HEAD, starting } from "#tests/helpers/sliceStarting.ts";
import {
  addPurpose,
  PARENT_BRANCH,
  PARENT_HEAD,
  parentAdded,
  refusalOf,
  withParent,
} from "./purposeAdded.ts";

/** `slice start` on a purpose subslice, which `slice add --purpose` adds (slice-003a2a, Design 6). */

/** `slice start slice-001.verification`, with what's given. */
const startIt = (fake: Fake, fields: Partial<PurposeStartAsked>) =>
  startPurpose(fake.ctx, IN_REPO, WRITE, {
    slice: id("slice-001.verification"),
    purpose: "verification",
    onto: null,
    planFrom: null,
    title: null,
    short: null,
    ...fields,
  });

/** slice-001 there as `parent` has it, with its verification subslice added. */
const withPurpose = async (parent: Promise<Fake>) => {
  const fake = await parent;
  await addPurpose(fake, {});
  return fake;
};
/** A parent started and its verification subslice added. */
const readyToStart = () => withPurpose(withParent({}));

describe("slice start on a purpose subslice", () => {
  it("starts it on its own id's branch, from its parent's, with no plan and no commit", async () => {
    // Arrange
    const fake = await readyToStart();

    // Act
    const result = await startIt(fake, { onto: PARENT_BRANCH });

    // Assert
    expect([dataOf(result).branch, dataOf(result).onto, dataOf(result).plan]).toStrictEqual([
      "slice-001.verification",
      PARENT_BRANCH,
      null,
    ]);
    expect(dataOf(result).signed.map(({ fact }) => fact.type)).toStrictEqual([
      "sliceStartedOnBranch",
      "sliceStateSet",
    ]);
    expect(fake.startsAsked.at(-1)).toMatchObject({
      slice: "slice-001.verification",
      branch: "slice-001.verification",
      onto: PARENT_HEAD,
      plan: null,
      made: false,
    });
  });
});

describe("slice start on a purpose subslice begun already", () => {
  it("switches to its branch when it's there already, made by hand or by a run before", async () => {
    // Arrange
    const fake = await withPurpose(withParent({ "slice-001.verification": PARENT_HEAD }));

    // Act, Assert
    const started = await startIt(fake, {});
    expect(started.success).toBe(true);
    expect(fake.startsAsked.at(-1)?.made).toBe(true);
  });

  it("finishes nothing when it's started already, and refuses saying so", async () => {
    // Arrange
    const fake = await readyToStart();
    await startIt(fake, {});

    // Act
    const again = await startIt(fake, {});

    // Assert
    expect(refusalOf(again)).toMatchObject({ code: "SLICE_STARTED" });
  });
});

describe("slice start on a purpose subslice, run again", () => {
  it("finishes a start held when run again, writing the state missing", async () => {
    // Arrange
    const fake = await readyToStart();
    const held = sliceStartedOnBranchFact({
      sliceId: "slice-001.verification",
      sliceBranchName: "slice-001.verification",
      startsFromBranchName: PARENT_BRANCH,
      docLocation: null,
      docBlob: null,
      planDraftedIn: null,
    });
    seedBoth(fake.rows, held, DEVALBO);

    // Act
    const again = await startIt(fake, {});

    // Assert
    expect(dataOf(again).signed.map(({ fact, written }) => [fact.type, written])).toStrictEqual([
      ["sliceStartedOnBranch", false],
      ["sliceStateSet", true],
    ]);
  });

  it("refuses a start held with a plan, as made by hand: this run's plan is none", async () => {
    // Arrange
    const fake = await readyToStart();
    const held = sliceStartedOnBranchFact({
      sliceId: "slice-001.verification",
      sliceBranchName: "slice-001.verification",
      startsFromBranchName: PARENT_BRANCH,
    });
    seedBoth(fake.rows, held, DEVALBO);

    // Act
    const started = await startIt(fake, {});
    const { message } = refusalOf(started);

    // Assert
    expect(message).toMatch(/this run's plan's path is none, not /u);
  });
});

describe("slice start on a purpose subslice: refused", () => {
  it.each([
    ["--title", { title: planTitleSchema.parse("a title") }],
    ["--plan-from", { planFrom: filePathSchema.parse("/repo/plan.md") }],
    ["--short", { short: shortNameSchema.parse("checks") }],
  ])("refuses %s, as it takes no plan (START-34..36)", async (option, fields) => {
    // Arrange
    const fake = await readyToStart();

    // Act, Assert
    const started = await startIt(fake, fields);
    expect(refusalOf(started)).toStrictEqual({
      code: "VALUE_INVALID",
      message: `slice-001.verification is a verification subslice: it writes one part of its parent's plan, so its start takes no plan\nleave out ${option}`,
    });
  });

  it("refuses it while its parent isn't started, saying how to start the parent", async () => {
    // Arrange
    const fake = await withPurpose(parentAdded({}));

    // Act, Assert
    const started = await startIt(fake, {});
    expect(refusalOf(started)).toStrictEqual({
      code: "ONTO_INVALID",
      message:
        "slice-001, which slice-001.verification is part of, isn't started: there's no branch to start from\nstart it first: pnpm dalbo slice start slice-001 --plan-from <plan> --author devalbo",
    });
  });

  it("refuses --onto that isn't its parent's branch", async () => {
    // Arrange
    const fake = await readyToStart();

    // Act, Assert
    const started = await startIt(fake, { onto: branchNameSchema.parse("main") });
    expect(refusalOf(started)).toStrictEqual({
      code: "ONTO_INVALID",
      message: "slice-001.verification starts on slice-001-first, not main\nleave out --onto",
    });
  });
});

describe("slice start on a purpose subslice: refused, its parent's branch or itself not there", () => {
  it("refuses it when its parent's branch isn't there, or it isn't added", async () => {
    // Arrange
    const noBranch = starting({});
    await defineSlice(noBranch.ctx, IN_REPO, WRITE, asked({}));
    seedBoth(
      noBranch.rows,
      sliceStartedOnBranchFact({ sliceBranchName: "slice-001-gone" }),
      DEVALBO,
    );
    await addPurpose(noBranch, {});

    // Act, Assert
    const started = await startIt(noBranch, {});
    expect(refusalOf(started)).toMatchObject({ code: "BRANCH_NOT_FOUND" });

    // Arrange
    const fake = await withParent({});

    // Act, Assert
    const unknown = await startIt(fake, {});
    expect(refusalOf(unknown)).toMatchObject({ code: "SLICE_NOT_FOUND" });
  });

  it("writes nothing and asks git for nothing when the store refuses", async () => {
    // Arrange
    const fake = starting({
      branches: { main: MAIN_HEAD, [PARENT_BRANCH]: PARENT_HEAD },
      failAtFact: 3,
    });

    // Act, Assert
    const started = await startIt(fake, {});
    expect(started.success).toBe(false);
    expect(fake.startsAsked).toStrictEqual([]);
  });
});
