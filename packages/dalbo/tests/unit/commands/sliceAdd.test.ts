import { seedBoth } from "../../helpers/fakeContext.ts";
import { describe, expect, it } from "vitest";
import { assignSlice, defineSlice } from "../../../src/commands/sliceAdd.ts";
import { listSlices } from "../../../src/commands/slicesListed.ts";
import { LETTERS, planPathSchema } from "dalbo-facts";
import {
  ALL,
  asked,
  CLANKER,
  id,
  IN_REPO,
  note,
  READ,
  WRITE,
  workspace,
} from "../../helpers/sliceCommands.ts";
import { REPO_ID, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { dataOf, plainResult } from "../../helpers/plainError.ts";

const sliceOf = (result: Awaited<ReturnType<typeof defineSlice>>) =>
  result.success ? result.data.slice : result.error.code;

describe("slice add", () => {
  it("takes the next top-level id, the same name again included, and writes to both stores", async () => {
    const fake = workspace();
    const first = await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    expect(first).toMatchObject({
      success: true,
      data: { slice: "slice-001", into: ["sqlite", "evolu"], written: true },
    });
    expect(sliceOf(await defineSlice(fake.ctx, IN_REPO, WRITE, asked()))).toBe("slice-002");
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toEqual([2, 2]);
  });

  it("takes the next id past the highest in the stores", async () => {
    const fake = workspace();
    const elsewhere = sliceAddedFact({ sliceId: "slice-007" });
    seedBoth(fake.rows, elsewhere, CLANKER);
    expect(sliceOf(await defineSlice(fake.ctx, IN_REPO, WRITE, asked()))).toBe("slice-008");
  });
});

describe("slice add, its id by what's there", () => {
  it("takes the next id past one only set, never added, and past other repos' none", async () => {
    const fake = workspace();
    const updated = stateSetFact({ sliceId: "slice-005" });
    const otherRepo = sliceAddedFact({ repoId: "ffffffffffff", sliceId: "slice-040" });
    seedBoth(fake.rows, updated, CLANKER);
    seedBoth(fake.rows, otherRepo, CLANKER);
    expect(sliceOf(await defineSlice(fake.ctx, IN_REPO, WRITE, asked()))).toBe("slice-006");
  });

  it("takes a parent's next child: a letter under a number, a number under a letter", async () => {
    const fake = workspace();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const child = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    expect(sliceOf(child)).toBe("slice-001a");
    const grandchild = await defineSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      asked({ parent: id("slice-001a") }),
    );
    expect(sliceOf(grandchild)).toBe("slice-001a1");
  });
});

describe("slice add: refusals", () => {
  it("refuses a parent that wasn't added, saying what to do on its own line (Design 22)", async () => {
    const fake = workspace();
    expect(
      plainResult(await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-009") }))),
    ).toMatchObject({
      success: false,
      error: {
        code: "SLICE_NOT_FOUND",
        message:
          "no slice slice-009 to be the parent\nadd it first, or leave out --parent for a slice at the top",
      },
    });
  });

  it("refuses a 27th child under a number", async () => {
    const fake = workspace();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    for (const letter of LETTERS) {
      expect(
        sliceOf(await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }))),
      ).toBe(`slice-001${letter}`);
    }
    expect(
      plainResult(await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }))),
    ).toMatchObject({
      success: false,
      error: {
        code: "SLICE_INVALID",
        message:
          "slice-001 has all its children already\nadd it at the top, or under another slice with --parent",
      },
    });
  });
});

describe("slice add: --plan, taken out (slice-003a2a, implementation 1)", () => {
  it("writes sliceAdded, with no plan", async () => {
    const fake = workspace();
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: null }));
    expect(dataOf(added).fact).toEqual({
      type: "sliceAdded",
      repoId: REPO_ID,
      atTime: "2026-12-05T23:00:00.000Z",
      sliceId: "slice-001",
      sliceName: "promote the minimum from the archive",
      parentSliceId: null,
    });
  });

  it("refuses a plan, saying it's recorded by the start, writing nothing", async () => {
    const fake = workspace();
    const plan = planPathSchema.parse("docs/dalbo/plans/x.md");
    expect(plainResult(await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ plan })))).toEqual({
      success: false,
      error: {
        code: "VALUE_INVALID",
        message:
          "--plan is taken out: a slice's plan, docs/dalbo/plans/x.md, is recorded by its start\nadd it without --plan, then start it: pnpm dalbo slice start <slice> --plan-from docs/dalbo/plans/x.md",
      },
    });
    expect(fake.rows.sqlite.size).toBe(0);
  });
});

describe("slice assign", () => {
  it("sets the owner of an added slice, with a note, leaving its state", async () => {
    const fake = workspace();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const assigned = await assignSlice(fake.ctx, IN_REPO, WRITE, {
      slice: id("slice-001"),
      agent: CLANKER,
      note: note("yours"),
    });
    expect(dataOf(assigned).fact).toEqual({
      type: "sliceOwnerSet",
      repoId: REPO_ID,
      atTime: "2026-12-05T23:00:01.000Z",
      sliceId: "slice-001",
      sliceOwner: CLANKER,
      note: "yours",
    });
    const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(dataOf(listed).map((view) => view.owner)).toEqual([CLANKER]);
  });
});

describe("slice assign, refused", () => {
  it("refuses a slice that wasn't added", async () => {
    const assigned = await assignSlice(workspace().ctx, IN_REPO, WRITE, {
      slice: id("slice-009"),
      agent: CLANKER,
      note: null,
    });
    expect(plainResult(assigned)).toMatchObject({
      success: false,
      error: {
        code: "SLICE_NOT_FOUND",
        message:
          'no slice slice-009\nadd it before assigning it: pnpm dalbo slice add --name "<name>" --author devalbo',
      },
    });
  });
});

describe("slice add --owner: added and assigned in one write (slice-012c, item 160)", () => {
  it("writes the slice and its owner together, each store as one, and lists it owned", async () => {
    const fake = workspace();
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ owner: CLANKER }));
    expect(dataOf(added).owned?.fact).toEqual({
      type: "sliceOwnerSet",
      repoId: REPO_ID,
      atTime: "2026-12-05T23:00:00.000Z",
      sliceId: "slice-001",
      sliceOwner: CLANKER,
      note: null,
    });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toEqual([2, 2]);
    const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(dataOf(listed).map((view) => view.owner)).toEqual([CLANKER]);
  });
});

describe("slice add --owner, refused (slice-012c, item 160)", () => {
  it("keeps neither when a store refuses the owner's fact", async () => {
    const fake = workspace({ failing: "evolu", failAtFact: 2 });
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ owner: CLANKER }));
    expect(added.success).toBe(false);
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toEqual([0, 0]);
  });

  it("assigns none when the slice is refused", async () => {
    const fake = workspace();
    const parent = id("slice-009");
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent, owner: CLANKER }));
    expect(sliceOf(added)).toBe("SLICE_NOT_FOUND");
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toEqual([0, 0]);
  });
});
