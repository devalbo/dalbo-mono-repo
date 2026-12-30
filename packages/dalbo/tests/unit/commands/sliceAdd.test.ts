import { seedBoth } from "#tests/helpers/fakeContext.ts";
import { describe, expect, it } from "vitest";
import { assignSlice, defineSlice } from "#src/commands/sliceAdd.ts";
import { listSlices } from "#src/commands/slicesListed.ts";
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
} from "#tests/helpers/sliceCommands.ts";
import { REPO_ID, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { dataOf, plainResult } from "#tests/helpers/plainError.ts";

const sliceOf = (result: Awaited<ReturnType<typeof defineSlice>>) =>
  result.success ? result.data.slice : result.error.code;

describe("slice add", () => {
  it("takes the next top-level id, the same name again included, and writes to both stores", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    const first = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Assert
    expect(first).toMatchObject({
      success: true,
      data: {
        slice: "slice-001",
        into: { stores: [{ shown: "sqlite" }, { shown: "evolu" }], pages: false },
        written: true,
      },
    });

    // Act, Assert
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    expect(sliceOf(added)).toBe("slice-002");
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toStrictEqual([2, 2]);
  });

  it("takes the next id past the highest in the stores", async () => {
    // Arrange
    const fake = workspace({});
    const elsewhere = sliceAddedFact({ sliceId: "slice-007" });
    seedBoth(fake.rows, elsewhere, CLANKER);

    // Act, Assert
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    expect(sliceOf(added)).toBe("slice-008");
  });
});

describe("slice add, its id by what's there", () => {
  it("takes the next id past one only set, never added, and past other repos' none", async () => {
    // Arrange
    const fake = workspace({});
    const updated = stateSetFact({ sliceId: "slice-005" });
    const otherRepo = sliceAddedFact({ repoId: "ffffffffffff", sliceId: "slice-040" });
    seedBoth(fake.rows, updated, CLANKER);
    seedBoth(fake.rows, otherRepo, CLANKER);

    // Act, Assert
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    expect(sliceOf(added)).toBe("slice-006");
  });

  it("takes a parent's next child: a letter under a number, a number under a letter", async () => {
    // Arrange
    const fake = workspace({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act
    const child = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));

    // Assert
    expect(sliceOf(child)).toBe("slice-001a");

    // Act
    const grandchild = await defineSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      asked({ parent: id("slice-001a") }),
    );

    // Assert
    expect(sliceOf(grandchild)).toBe("slice-001a1");
  });
});

describe("slice add: refusals", () => {
  it("refuses a parent that wasn't added, saying what to do on its own line (Design 22)", async () => {
    // Arrange
    const fake = workspace({});

    // Act, Assert
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-009") }));
    expect(plainResult(added)).toMatchObject({
      success: false,
      error: {
        code: "SLICE_NOT_FOUND",
        message:
          "no slice slice-009 to be the parent\nadd it first, or leave out --parent for a slice at the top",
      },
    });
  });

  it("refuses a 27th child under a number", async () => {
    // Arrange
    const fake = workspace({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    for (const letter of LETTERS) {
      const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
      expect(sliceOf(added)).toBe(`slice-001${letter}`);
    }
    const refused = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    expect(plainResult(refused)).toMatchObject({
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
    // Arrange
    const fake = workspace({});

    // Act
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: null }));

    // Assert
    expect(dataOf(added).fact).toStrictEqual({
      type: "sliceAdded",
      repoId: REPO_ID,
      atTime: "2026-12-05T23:00:00.000Z",
      sliceId: "slice-001",
      sliceName: "promote the minimum from the archive",
      parentSliceId: null,
    });
  });

  it("refuses a plan, saying it's recorded by the start, writing nothing", async () => {
    // Arrange
    const fake = workspace({});
    const plan = planPathSchema.parse("docs/dalbo/plans/x.md");

    // Act, Assert
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ plan }));
    expect(plainResult(added)).toStrictEqual({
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
    // Arrange
    const fake = workspace({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act
    const assigned = await assignSlice(fake.ctx, IN_REPO, WRITE, {
      slice: id("slice-001"),
      agent: CLANKER,
      note: note("yours"),
    });

    // Assert
    expect(dataOf(assigned).fact).toStrictEqual({
      type: "sliceOwnerSet",
      repoId: REPO_ID,
      atTime: "2026-12-05T23:00:01.000Z",
      sliceId: "slice-001",
      sliceOwner: CLANKER,
      note: "yours",
    });

    // Act
    const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);

    // Assert
    expect(dataOf(listed).map((view) => view.owner)).toStrictEqual([CLANKER]);
  });
});

describe("slice assign, refused", () => {
  it("refuses a slice that wasn't added", async () => {
    // Act
    const assigned = await assignSlice(workspace({}).ctx, IN_REPO, WRITE, {
      slice: id("slice-009"),
      agent: CLANKER,
      note: null,
    });

    // Assert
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
    // Arrange
    const fake = workspace({});

    // Act
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ owner: CLANKER }));

    // Assert
    expect(dataOf(added).owned?.fact).toStrictEqual({
      type: "sliceOwnerSet",
      repoId: REPO_ID,
      atTime: "2026-12-05T23:00:00.000Z",
      sliceId: "slice-001",
      sliceOwner: CLANKER,
      note: null,
    });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toStrictEqual([2, 2]);

    // Act
    const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);

    // Assert
    expect(dataOf(listed).map((view) => view.owner)).toStrictEqual([CLANKER]);
  });
});

describe("slice add --owner, refused (slice-012c, item 160)", () => {
  it("keeps neither when a store refuses the owner's fact", async () => {
    // Arrange
    const fake = workspace({ failing: "evolu", failAtFact: 2 });

    // Act
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ owner: CLANKER }));

    // Assert
    expect(added.success).toBe(false);
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toStrictEqual([0, 0]);
  });

  it("assigns none when the slice is refused", async () => {
    // Arrange
    const fake = workspace({});
    const parent = id("slice-009");

    // Act
    const added = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent, owner: CLANKER }));

    // Assert
    expect(sliceOf(added)).toBe("SLICE_NOT_FOUND");
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toStrictEqual([0, 0]);
  });
});
