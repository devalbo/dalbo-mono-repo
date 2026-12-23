import { seedBoth } from "../../helpers/fakeContext.ts";
import { describe, expect, it } from "vitest";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { purposeSubsliceOf } from "../../../src/facts/basics/sliceIds.ts";
import { type PurposeStartAsked, startPurpose } from "../../../src/commands/slicePurpose.ts";
import { branchNameSchema, commitSchema, sliceNameSchema } from "../../../src/facts/sliceSchema.ts";
import { filePathSchema } from "../../../src/facts/basics/paths.ts";
import { listSlices } from "../../../src/commands/slicesListed.ts";
import { planTitleSchema, shortNameSchema } from "../../../src/commands/planFile.ts";
import { ALL, asked, DEVALBO, id, IN_REPO, READ, WRITE } from "../../helpers/sliceCommands.ts";
import { sliceStartedOnBranchFact } from "../../helpers/sliceFacts.ts";
import { plainError } from "../../helpers/plainError.ts";
import type { CommandResult } from "../../../src/commands/result.ts";
import { MAIN_HEAD, starting } from "../../helpers/sliceStarting.ts";

/** `slice add --purpose`, and `slice start` on what it adds (slice-003a2a, Design 6). */

const PARENT_BRANCH = branchNameSchema.parse("slice-001-first");
const PARENT_HEAD = commitSchema.parse("b".repeat(40));

/** slice-001 added, named "first", and with `started` its start on `slice-001-first`. */
const withParent = async ({ started = true, branches = {} } = {}) => {
  const fake = starting({
    branches: { main: MAIN_HEAD, [PARENT_BRANCH]: PARENT_HEAD, ...branches },
  });
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ name: sliceNameSchema.parse("first") }));
  if (started) {
    seedBoth(fake.rows, sliceStartedOnBranchFact({ sliceBranchName: PARENT_BRANCH }), DEVALBO);
  }
  return fake;
};

type Fake = Awaited<ReturnType<typeof withParent>>;

/** A refusal's code and message, said plainly; what succeeded, as it is. */
const said = <T>(result: CommandResult<T>) => (result.success ? result : plainError(result.error));

/** `slice add --purpose <purpose> --parent slice-001`, a name only when given. */
const addPurpose = (fake: Fake, fields: Partial<Parameters<typeof asked>[0]> = {}) =>
  defineSlice(
    fake.ctx,
    IN_REPO,
    WRITE,
    asked({ parent: id("slice-001"), purpose: "verification", name: null, ...fields }),
  );

/** The name `slices` shows for a slice. */
const nameOf = async (fake: Fake, slice: string) => {
  const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);
  return listed.success ? listed.data.find((view) => view.slice === slice)?.name : listed;
};

describe("slice add --purpose", () => {
  it("adds the parent's subslice for it, named from the parent (ADD-08) or as given (ADD-09)", async () => {
    const fake = await withParent();
    expect(await addPurpose(fake)).toMatchObject({
      success: true,
      data: { slice: "slice-001.verification" },
    });
    const named = sliceNameSchema.parse("the build");
    await addPurpose(fake, { purpose: "implementation", name: named });
    expect(await nameOf(fake, "slice-001.verification")).toBe("verification: first");
    expect(await nameOf(fake, "slice-001.implementation")).toBe("the build");
  });

  it("names it by its parent's id when its parent's name would make one over the maximum", async () => {
    const fake = starting();
    const long = sliceNameSchema.parse("x".repeat(490));
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ name: long }));
    await addPurpose(fake, { purpose: "reconciliation" });
    expect(await nameOf(fake, "slice-001.reconciliation")).toBe("reconciliation of slice-001");
  });

  it("adds a part under it as under any slice, a letter after a dot (ADD-14)", async () => {
    const fake = await withParent();
    await addPurpose(fake);
    const part = await defineSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      asked({ parent: id("slice-001.verification") }),
    );
    expect(part.success && part.data.slice).toBe("slice-001.verification.a");
  });
});

describe("slice add --purpose: refused", () => {
  it.each([
    [
      "ADD-10, with no parent",
      { parent: null },
      "VALUE_INVALID",
      "--purpose takes --parent: a purpose subslice is one part of a slice's work\ngive --parent with the slice it's for",
    ],
    [
      "ADD-11, under a slice not added",
      { parent: id("slice-009") },
      "SLICE_NOT_FOUND",
      "no slice slice-009 to be the parent\nadd it first, then its verification subslice",
    ],
    [
      "ADD-12, under a purpose",
      { parent: id("slice-001.verification"), purpose: "implementation" as const },
      "SLICE_INVALID",
      'slice-001.verification is under a purpose already, and its parts are that purpose\'s too\nleave out --purpose: pnpm dalbo slice add --name "<name>" --parent slice-001.verification',
    ],
    [
      "ADD-13, that purpose there",
      {},
      "SLICE_INVALID",
      'slice-001 has its verification subslice already, slice-001.verification\nsplit its work into parts under it: pnpm dalbo slice add --name "<name>" --parent slice-001.verification',
    ],
  ])("refuses one %s, writing nothing", async (_case, fields, code, words) => {
    const fake = await withParent();
    await addPurpose(fake);
    const rows = fake.rows.sqlite.size;
    expect(said(await addPurpose(fake, fields))).toEqual({ code, message: words });
    expect(fake.rows.sqlite.size).toBe(rows);
  });

  it("refuses a slice without a purpose given no name", async () => {
    const fake = await withParent();
    expect(said(await addPurpose(fake, { purpose: null }))).toEqual({
      code: "VALUE_INVALID",
      message:
        "no name for the slice\ngive --name; only a purpose subslice, added with --purpose, is named from its parent",
    });
  });
});

/** `slice start slice-001.verification`, with what's given. */
const startIt = (fake: Fake, fields: Partial<PurposeStartAsked> = {}) =>
  startPurpose(fake.ctx, IN_REPO, WRITE, {
    slice: id("slice-001.verification"),
    purpose: "verification",
    onto: null,
    planFrom: null,
    title: null,
    short: null,
    ...fields,
  });

/** A parent started and its verification subslice added. */
const readyToStart = async (options: Parameters<typeof withParent>[0] = {}) => {
  const fake = await withParent(options);
  await addPurpose(fake);
  return fake;
};

describe("slice start on a purpose subslice", () => {
  it("starts it on its own id's branch, from its parent's, with no plan and no commit", async () => {
    const fake = await readyToStart();
    const result = await startIt(fake, { onto: PARENT_BRANCH });
    expect(result.success && [result.data.branch, result.data.onto, result.data.plan]).toEqual([
      "slice-001.verification",
      PARENT_BRANCH,
      null,
    ]);
    expect(result.success && result.data.signed.map(({ fact }) => fact.type)).toEqual([
      "sliceStartedOnBranch",
      "sliceStateSet",
    ]);
    expect(fake.startsAsked.at(-1)).toMatchObject({
      slice: "slice-001.verification",
      branch: "slice-001.verification",
      onto: PARENT_HEAD,
      planPath: null,
      made: false,
    });
  });

  it("switches to its branch when it's there already, made by hand or by a run before", async () => {
    const fake = await readyToStart({ branches: { "slice-001.verification": PARENT_HEAD } });
    expect((await startIt(fake)).success).toBe(true);
    expect(fake.startsAsked.at(-1)?.made).toBe(true);
  });

  it("finishes nothing when it's started already, and refuses saying so", async () => {
    const fake = await readyToStart();
    await startIt(fake);
    const again = await startIt(fake);
    expect(said(again)).toMatchObject({ code: "SLICE_STARTED" });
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
    const again = await startIt(fake);
    expect(
      again.success && again.data.signed.map(({ fact, written }) => [fact.type, written]),
    ).toEqual([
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
    const result = said(await startIt(fake));
    expect("message" in result && result.message).toMatch(/this run's plan's path is none, not /u);
  });
});

describe("slice start on a purpose subslice: refused", () => {
  it.each([
    ["--title", { title: planTitleSchema.parse("a title") }],
    ["--plan-from", { planFrom: filePathSchema.parse("/repo/plan.md") }],
    ["--short", { short: shortNameSchema.parse("checks") }],
  ])("refuses %s, as it takes no plan (START-34..36)", async (option, fields) => {
    const fake = await readyToStart();
    expect(said(await startIt(fake, fields))).toEqual({
      code: "VALUE_INVALID",
      message: `slice-001.verification is a verification subslice: it writes one part of its parent's plan, so its start takes no plan\nleave out ${option}`,
    });
  });

  it("refuses it while its parent isn't started, saying how to start the parent", async () => {
    const fake = await readyToStart({ started: false });
    expect(said(await startIt(fake))).toEqual({
      code: "ONTO_INVALID",
      message:
        "slice-001, which slice-001.verification is part of, isn't started: there's no branch to start from\nstart it first: pnpm dalbo slice start slice-001 --plan-from <plan> --author devalbo",
    });
  });

  it("refuses --onto that isn't its parent's branch", async () => {
    const fake = await readyToStart();
    expect(said(await startIt(fake, { onto: branchNameSchema.parse("main") }))).toEqual({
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
    await addPurpose(noBranch);
    expect(said(await startIt(noBranch))).toMatchObject({ code: "BRANCH_NOT_FOUND" });
    const fake = await withParent();
    expect(said(await startIt(fake))).toMatchObject({ code: "SLICE_NOT_FOUND" });
  });

  it("writes nothing and asks git for nothing when the store refuses", async () => {
    const fake = starting({
      branches: { main: MAIN_HEAD, [PARENT_BRANCH]: PARENT_HEAD },
      failAtFact: 3,
    });
    expect((await startIt(fake)).success).toBe(false);
    expect(fake.startsAsked).toEqual([]);
  });
});

describe("purposeSubsliceOf", () => {
  it("names the purpose of a purpose subslice, and none of a slice under one", () => {
    expect(purposeSubsliceOf(id("slice-001.verification"))).toBe("verification");
    expect(purposeSubsliceOf(id("slice-001.verification.a"))).toBeNull();
    expect(purposeSubsliceOf(id("slice-001"))).toBeNull();
  });
});
