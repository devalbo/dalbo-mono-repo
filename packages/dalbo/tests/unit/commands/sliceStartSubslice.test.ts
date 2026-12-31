import { dataOf } from "#tests/helpers/plainError.ts";
import { seedBoth } from "#tests/helpers/fakeContext.ts";
import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { branchNameSchema, commitSchema } from "dalbo-facts";
import { asked, DEVALBO, id, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { sliceStartedOnBranchFact, stateSetFact } from "dalbo-facts/shared-test";
import { MAIN_HEAD, refused, start, starting } from "#tests/helpers/sliceStarting.ts";

/** `slice start` on the fake, for a subslice: the branch it starts on (`sliceStarting.ts`). */

describe("slice start: a subslice", () => {
  it("starts a subslice on its parent's recorded branch, --onto agreeing or not given", async () => {
    // Arrange
    const fake = starting({
      branches: { main: MAIN_HEAD, "slice-001-plan-the-start": commitSchema.parse("b".repeat(40)) },
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    const parentStart = sliceStartedOnBranchFact({ sliceBranchName: "slice-001-plan-the-start" });
    seedBoth(fake.rows, parentStart, DEVALBO);
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));

    // Act, Assert
    await expect(
      refused(fake, { slice: id("slice-001a"), onto: branchNameSchema.parse("main") }),
    ).resolves.toStrictEqual({
      code: "ONTO_INVALID",
      message: "slice-001a starts on slice-001-plan-the-start, not main\nleave out --onto",
    });

    // Act
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ slice: id("slice-001a"), onto: branchNameSchema.parse("slice-001-plan-the-start") }),
    );

    // Assert
    expect([dataOf(result).branch, dataOf(result).onto]).toStrictEqual([
      "slice-001a-plan-the-start",
      "slice-001-plan-the-start",
    ]);
    expect(fake.startsAsked.at(-1)?.onto).toBe("b".repeat(40));
  });
});

describe("slice start: a parent with two starts recorded", () => {
  it("starts its subslice on the first, the start that holds", async () => {
    // Arrange
    const fake = starting({
      branches: { main: MAIN_HEAD, "slice-001-first": commitSchema.parse("d".repeat(40)) },
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    const later = sliceStartedOnBranchFact({
      sliceBranchName: "slice-001-later",
      atTime: "2026-12-06T09:00:00.000Z",
    });
    const first = sliceStartedOnBranchFact({ sliceBranchName: "slice-001-first" });
    for (const fact of [later, first]) {
      seedBoth(fake.rows, fact, DEVALBO);
    }
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));

    // Act
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start({ slice: id("slice-001a") }));

    // Assert
    expect(dataOf(result).onto).toBe("slice-001-first");
  });
});

describe("slice start: a subslice whose parent was started by hand", () => {
  it("takes --onto for a parent with no start recorded, refusing without it", async () => {
    // Arrange
    const fake = starting({
      branches: { main: MAIN_HEAD, "slice-001-by-hand": commitSchema.parse("c".repeat(40)) },
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));

    // Act, Assert
    await expect(refused(fake, { slice: id("slice-001a") })).resolves.toStrictEqual({
      code: "ONTO_INVALID",
      message: "slice-001 has no start recorded\ngive --onto with the branch it's on",
    });

    // Arrange
    const onto = branchNameSchema.parse("slice-001-by-hand");

    // Act
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ slice: id("slice-001a"), onto }),
    );

    // Assert
    expect(dataOf(result).onto).toBe("slice-001-by-hand");

    // Act, Assert
    await expect(refused(fake, { onto: branchNameSchema.parse("develop") })).resolves.toStrictEqual(
      {
        code: "ONTO_INVALID",
        message: "slice-001 starts on main, not develop\nleave out --onto",
      },
    );
  });
});

/** A start of slice-001a, its parent in `state`: what it warns, said plainly; or null. */
const warned = async (state: "building" | "dropped" | "landed-on-main") => {
  const fake = starting({
    branches: { main: MAIN_HEAD, "slice-001-plan-the-start": commitSchema.parse("b".repeat(40)) },
  });
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
  const facts = [
    sliceStartedOnBranchFact({ sliceBranchName: "slice-001-plan-the-start" }),
    stateSetFact({ sliceState: state }),
  ];
  for (const fact of facts) {
    seedBoth(fake.rows, fact, DEVALBO);
  }
  const result = await startSlice(fake.ctx, IN_REPO, WRITE, start({ slice: id("slice-001a") }));
  const { warning } = dataOf(result);
  return warning === null ? null : formatMessage(warning, { quotes: false });
};

describe("slice start: a subslice whose parent has ended (Design 10)", () => {
  it("goes ahead and warns, naming the parent and its state", async () => {
    // Act, Assert
    await expect(warned("dropped")).resolves.toBe(
      "slice-001, which slice-001a is part of, is dropped\nstarted all the same; if its work isn't over: pnpm dalbo slice set slice-001 --state planned --author devalbo",
    );
    await expect(warned("landed-on-main")).resolves.toBe(
      "slice-001, which slice-001a is part of, is landed-on-main\nstarted all the same: its work has landed, and a landed slice stays so",
    );
  });

  it("says nothing more under a parent still open", async () => {
    // Act, Assert
    await expect(warned("building")).resolves.toBeNull();
  });
});
