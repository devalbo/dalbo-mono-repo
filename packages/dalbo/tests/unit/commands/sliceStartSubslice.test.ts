import { describe, expect, it } from "vitest";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { startSlice } from "../../../src/commands/sliceStart.ts";
import { branchNameSchema, commitSchema } from "../../../src/facts/sliceSchema.ts";
import { factId } from "../../../src/facts/store.ts";
import { asked, DEVALBO, id, IN_REPO, WRITE } from "../../helpers/sliceCommands.ts";
import { sliceStartedFact } from "../../helpers/sliceFacts.ts";
import { MAIN_HEAD, refused, start, starting } from "../../helpers/sliceStarting.ts";

/** `slice start` on the fake, for a subslice: the branch it starts on (`sliceStarting.ts`). */

describe("slice start: a subslice", () => {
  it("starts a subslice on its parent's recorded branch, --onto agreeing or not given", async () => {
    const fake = starting({
      branches: { main: MAIN_HEAD, "slice-001-plan-the-start": commitSchema.parse("b".repeat(40)) },
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const parentStart = sliceStartedFact({ branch: "slice-001-plan-the-start" });
    fake.rows.sqlite.set(factId(parentStart), { fact: parentStart, author: DEVALBO });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    expect(
      await refused(fake, { slice: id("slice-001a"), onto: branchNameSchema.parse("main") }),
    ).toEqual({
      code: "ONTO_INVALID",
      message: "slice-001a starts on slice-001-plan-the-start, not main\nleave out --onto",
    });
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ slice: id("slice-001a"), onto: branchNameSchema.parse("slice-001-plan-the-start") }),
    );
    expect(result.success && [result.data.branch, result.data.onto]).toEqual([
      "slice-001a-plan-the-start",
      "slice-001-plan-the-start",
    ]);
    expect(fake.startsAsked.at(-1)?.onto).toBe("b".repeat(40));
  });
});

describe("slice start: a parent with two starts recorded", () => {
  it("starts its subslice on the first, the start that holds", async () => {
    const fake = starting({
      branches: { main: MAIN_HEAD, "slice-001-first": commitSchema.parse("d".repeat(40)) },
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const later = sliceStartedFact({ branch: "slice-001-later", at: "2026-12-06T09:00:00.000Z" });
    const first = sliceStartedFact({ branch: "slice-001-first" });
    for (const fact of [later, first]) {
      fake.rows.sqlite.set(factId(fact), { fact, author: DEVALBO });
    }
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start({ slice: id("slice-001a") }));
    expect(result.success && result.data.onto).toBe("slice-001-first");
  });
});

describe("slice start: a subslice whose parent was started by hand", () => {
  it("takes --onto for a parent with no start recorded, refusing without it", async () => {
    const fake = starting({
      branches: { main: MAIN_HEAD, "slice-001-by-hand": commitSchema.parse("c".repeat(40)) },
    });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    expect(await refused(fake, { slice: id("slice-001a") })).toEqual({
      code: "ONTO_INVALID",
      message: "slice-001 has no start recorded\ngive --onto with the branch it's on",
    });
    const onto = branchNameSchema.parse("slice-001-by-hand");
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ slice: id("slice-001a"), onto }),
    );
    expect(result.success && result.data.onto).toBe("slice-001-by-hand");
    expect(await refused(fake, { onto: branchNameSchema.parse("develop") })).toEqual({
      code: "ONTO_INVALID",
      message: "slice-001 starts on main, not develop\nleave out --onto",
    });
  });
});
