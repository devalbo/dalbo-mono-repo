import { branchNameSchema, commitSchema, purposeSchema, sliceStateSchema } from "dalbo-facts";
import {
  ownerSetFact,
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { assignSlice, defineSlice } from "#src/commands/sliceAdd.ts";
import { startPurpose } from "#src/commands/slicePurpose.ts";
import { updateSlice } from "#src/commands/sliceSet.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { seedBoth } from "#tests/helpers/fakeContext.ts";
import { asked, CLANKER, DEVALBO, id, IN_REPO, set, WRITE } from "#tests/helpers/sliceCommands.ts";
import { MAIN_HEAD, start, starting } from "#tests/helpers/sliceStarting.ts";

/**
 * Two commands that meet (slice-033c, Design 2): each has read the store and found it can write, and another's write is there by the time
 * it has the lock. It decides again by that one's rows too.
 */

const PARENT = branchNameSchema.parse("slice-001-first");
type Fake = ReturnType<typeof starting>;
type Row = Parameters<typeof seedBoth>[1];

/** slice-001 added, and started where a part of it is what's started. */
const begun = (...rows: readonly Row[]): Fake => {
  const head = commitSchema.parse("b".repeat(40));
  const fake = starting({ branches: { main: MAIN_HEAD, [PARENT]: head } });
  for (const row of [sliceAddedFact({}), ...rows]) seedBoth(fake.rows, row, DEVALBO);
  return fake;
};

/** The same store, another's `row` written just before this command has the lock. */
const meeting = (fake: Fake, row: Row): Fake["ctx"] => {
  const open: Fake["ctx"]["facts"]["open"] = async (...choice) => {
    const store = await fake.ctx.facts.open(...choice);
    const exclusive: typeof store.exclusive = (body) => {
      seedBoth(fake.rows, row, CLANKER);
      return store.exclusive(body);
    };
    return { ...store, exclusive };
  };
  return { ...fake.ctx, facts: { ...fake.ctx.facts, open } };
};

const startedBy = (slice: ReturnType<typeof id>) =>
  sliceStartedOnBranchFact({ sliceId: slice, sliceBranchName: "slice-001-anothers" });

describe("two commands that meet at the lock", () => {
  it("two `slice add`: the second takes the next id, and never the same", async () => {
    // Arrange
    const ctx = meeting(begun(), sliceAddedFact({ sliceId: "slice-002" }));

    // Act
    const added = await defineSlice(ctx, IN_REPO, WRITE, asked({}));

    // Assert
    expect(added).toMatchObject({ success: true, data: { slice: "slice-003" } });
  });

  it("two `slice set`: a move the other's state doesn't allow is refused", async () => {
    // Arrange
    const building = sliceStateSchema.parse("building");
    const fake = begun();
    const landed = stateSetFact({
      sliceState: "landed-on-main",
      atTime: "2026-12-05T23:30:00.000Z",
    });

    // Act
    const moved = await updateSlice(
      meeting(fake, landed),
      IN_REPO,
      WRITE,
      set({ slice: id("slice-001"), state: building }),
    );

    // Assert
    expect(moved).toMatchObject({ success: false, error: { code: "SLICE_MOVE_INVALID" } });
  });

  it("a `slice assign` with another: both are kept", async () => {
    // Arrange
    const fake = begun();
    const before = fake.rows.sqlite.size;
    const given = { slice: id("slice-001"), agent: CLANKER, note: null };

    // Act
    const assigned = await assignSlice(meeting(fake, ownerSetFact({})), IN_REPO, WRITE, given);

    // Assert
    expect(assigned).toMatchObject({ success: true });
    expect(fake.rows.sqlite.size).toBe(before + 2);
  });
});

describe("two starts that meet at the lock", () => {
  it("two `slice start` of one slice: the second is refused, its plan never written", async () => {
    // Arrange
    const fake = begun();
    const files = new Map(fake.files);

    // Act
    const second = await startSlice(
      meeting(fake, startedBy(id("slice-001"))),
      IN_REPO,
      WRITE,
      start({}),
    );

    // Assert
    expect(second).toMatchObject({ success: false, error: { code: "SLICE_STARTED" } });
    expect(fake.files).toStrictEqual(files);
    expect(fake.startsAsked).toStrictEqual([]);
  });

  it("two `slice start` of one purpose subslice: the same", async () => {
    // Arrange
    const slice = id("slice-001.verification");
    const fake = begun(
      sliceStartedOnBranchFact({ sliceBranchName: PARENT }),
      sliceAddedFact({ sliceId: slice, parentSliceId: "slice-001" }),
    );
    const purpose = purposeSchema.parse("verification");
    const none = { onto: null, planFrom: null, title: null, short: null };

    // Act
    const second = await startPurpose(meeting(fake, startedBy(slice)), IN_REPO, WRITE, {
      slice,
      purpose,
      ...none,
    });

    // Assert
    expect(second).toMatchObject({ success: false, error: { code: "SLICE_STARTED" } });
    expect(fake.startsAsked).toStrictEqual([]);
  });
});
