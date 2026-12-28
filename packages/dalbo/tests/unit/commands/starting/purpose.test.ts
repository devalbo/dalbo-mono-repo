import { describe, expect, it } from "vitest";
import { branchNameSchema, filePathSchema } from "dalbo-facts";
import { sliceStartedOnBranchFact } from "dalbo-facts/shared-test";
import { planTitleSchema, shortNameSchema } from "#src/commands/planFile.ts";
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
    const fake = await readyToStart();
    const result = await startIt(fake, { onto: PARENT_BRANCH });
    expect([dataOf(result).branch, dataOf(result).onto, dataOf(result).plan]).toEqual([
      "slice-001.verification",
      PARENT_BRANCH,
      null,
    ]);
    expect(dataOf(result).signed.map(({ fact }) => fact.type)).toEqual([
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

  it("switches to its branch when it's there already, made by hand or by a run before", async () => {
    const fake = await withPurpose(withParent({ "slice-001.verification": PARENT_HEAD }));
    expect((await startIt(fake, {})).success).toBe(true);
    expect(fake.startsAsked.at(-1)?.made).toBe(true);
  });

  it("finishes nothing when it's started already, and refuses saying so", async () => {
    const fake = await readyToStart();
    await startIt(fake, {});
    const again = await startIt(fake, {});
    expect(refusalOf(again)).toMatchObject({ code: "SLICE_STARTED" });
  });
});

describe("slice start on a purpose subslice, run again", () => {
  it("finishes a start held when run again, writing the state missing", async () => {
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
    const again = await startIt(fake, {});
    expect(dataOf(again).signed.map(({ fact, written }) => [fact.type, written])).toEqual([
      ["sliceStartedOnBranch", false],
      ["sliceStateSet", true],
    ]);
  });

  it("refuses a start held with a plan, as made by hand: this run's plan is none", async () => {
    const fake = await readyToStart();
    const held = sliceStartedOnBranchFact({
      sliceId: "slice-001.verification",
      sliceBranchName: "slice-001.verification",
      startsFromBranchName: PARENT_BRANCH,
    });
    seedBoth(fake.rows, held, DEVALBO);
    const { message } = refusalOf(await startIt(fake, {}));
    expect(message).toMatch(/this run's plan's path is none, not /u);
  });
});

describe("slice start on a purpose subslice: refused", () => {
  it.each([
    ["--title", { title: planTitleSchema.parse("a title") }],
    ["--plan-from", { planFrom: filePathSchema.parse("/repo/plan.md") }],
    ["--short", { short: shortNameSchema.parse("checks") }],
  ])("refuses %s, as it takes no plan (START-34..36)", async (option, fields) => {
    const fake = await readyToStart();
    expect(refusalOf(await startIt(fake, fields))).toEqual({
      code: "VALUE_INVALID",
      message: `slice-001.verification is a verification subslice: it writes one part of its parent's plan, so its start takes no plan\nleave out ${option}`,
    });
  });

  it("refuses it while its parent isn't started, saying how to start the parent", async () => {
    const fake = await withPurpose(parentAdded({}));
    expect(refusalOf(await startIt(fake, {}))).toEqual({
      code: "ONTO_INVALID",
      message:
        "slice-001, which slice-001.verification is part of, isn't started: there's no branch to start from\nstart it first: pnpm dalbo slice start slice-001 --plan-from <plan> --author devalbo",
    });
  });

  it("refuses --onto that isn't its parent's branch", async () => {
    const fake = await readyToStart();
    expect(refusalOf(await startIt(fake, { onto: branchNameSchema.parse("main") }))).toEqual({
      code: "ONTO_INVALID",
      message: "slice-001.verification starts on slice-001-first, not main\nleave out --onto",
    });
  });
});

describe("slice start on a purpose subslice: refused, its parent's branch or itself not there", () => {
  it("refuses it when its parent's branch isn't there, or it isn't added", async () => {
    const gone = await readyToStart();
    seedBoth(
      gone.rows,
      sliceStartedOnBranchFact({
        sliceBranchName: "slice-001-first",
        atTime: "2026-12-04T09:00:00.000Z",
      }),
      DEVALBO,
    );
    const noBranch = starting();
    await defineSlice(noBranch.ctx, IN_REPO, WRITE, asked());
    seedBoth(
      noBranch.rows,
      sliceStartedOnBranchFact({ sliceBranchName: "slice-001-gone" }),
      DEVALBO,
    );
    await addPurpose(noBranch, {});
    expect(refusalOf(await startIt(noBranch, {}))).toMatchObject({ code: "BRANCH_NOT_FOUND" });
    const fake = await withParent({});
    expect(refusalOf(await startIt(fake, {}))).toMatchObject({ code: "SLICE_NOT_FOUND" });
  });

  it("writes nothing and asks git for nothing when the store refuses", async () => {
    const fake = starting({
      branches: { main: MAIN_HEAD, [PARENT_BRANCH]: PARENT_HEAD },
      failAtFact: 3,
    });
    expect((await startIt(fake, {})).success).toBe(false);
    expect(fake.startsAsked).toEqual([]);
  });
});
