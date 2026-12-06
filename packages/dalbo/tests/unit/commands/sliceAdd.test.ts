import { describe, expect, it } from "vitest";
import { assignSlice, defineSlice } from "../../../src/commands/sliceAdd.ts";
import { listSlices } from "../../../src/commands/sliceView.ts";
import { LETTERS } from "../../../src/commands/sliceIds.ts";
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
import { sliceFact, sliceUpdateFact } from "../../helpers/sliceFacts.ts";
import { factId } from "../../../src/facts/store.ts";

const sliceOf = (result: Awaited<ReturnType<typeof defineSlice>>) =>
  result.success ? result.data.slice : result.error.code;

describe("slice add", () => {
  it("takes the next top-level id, the same name again included, and writes to both stores", async () => {
    const fake = workspace();
    const first = await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    expect(first).toMatchObject({
      success: true,
      data: { slice: "slice-001", written: { sqlite: true, evolu: true } },
    });
    expect(sliceOf(await defineSlice(fake.ctx, IN_REPO, WRITE, asked()))).toBe("slice-002");
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toEqual([2, 2]);
  });

  it("takes the next id past the highest in either store", async () => {
    const fake = workspace();
    const elsewhere = sliceFact({ repo: "dalbo-mono-repo", slice: "slice-007" });
    fake.rows.evolu.set(factId(elsewhere), { fact: elsewhere, author: CLANKER });
    expect(sliceOf(await defineSlice(fake.ctx, IN_REPO, WRITE, asked()))).toBe("slice-008");
  });

  it("takes the next id past one only updated, never added, and past other repos' none", async () => {
    const fake = workspace();
    const updated = sliceUpdateFact({ repo: "dalbo-mono-repo", slice: "slice-005" });
    const otherRepo = sliceFact({ repo: "site-devalbo-com", slice: "slice-040" });
    fake.rows.sqlite.set(factId(updated), { fact: updated, author: CLANKER });
    fake.rows.sqlite.set(factId(otherRepo), { fact: otherRepo, author: CLANKER });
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

describe("slice add: given an id", () => {
  it("defines a slice again by its id, its parent read from the id", async () => {
    const fake = workspace();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const again = await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ slice: id("slice-001b") }));
    expect(again).toMatchObject({ success: true, data: { slice: "slice-001b" } });
    expect(again.success && again.data.fact).toMatchObject({ parent: "slice-001" });
    const same = await defineSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      asked({ slice: id("slice-001c"), parent: id("slice-001") }),
    );
    expect(sliceOf(same)).toBe("slice-001c");
  });
});

describe("slice add: refusals", () => {
  it("refuses a parent that wasn't added, or isn't the id's", async () => {
    const fake = workspace();
    expect(
      sliceOf(await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-009") }))),
    ).toBe("SLICE_NOT_FOUND");
    expect(
      sliceOf(await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ slice: id("slice-009a") }))),
    ).toBe("SLICE_NOT_FOUND");
    const mismatch = await defineSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      asked({ slice: id("slice-001a"), parent: id("slice-002") }),
    );
    expect(mismatch).toMatchObject({
      success: false,
      error: {
        code: "SLICE_INVALID",
        message: "slice-001a's parent is slice-001, by its id; leave --parent out",
      },
    });
    const top = await defineSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      asked({ slice: id("slice-003"), parent: id("slice-002") }),
    );
    expect(top).toMatchObject({
      error: { message: "slice-003's parent is none, by its id; leave --parent out" },
    });
  });

  it("refuses a 27th child under a number", async () => {
    const fake = workspace();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    for (const letter of LETTERS) {
      await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ slice: id(`slice-001${letter}`) }));
    }
    expect(
      await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") })),
    ).toMatchObject({
      success: false,
      error: { code: "SLICE_INVALID", message: "slice-001 has all its children already" },
    });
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
    expect(assigned.success && assigned.data.fact).toMatchObject({
      type: "sliceUpdate",
      state: null,
      owner: CLANKER,
      note: "yours",
    });
    const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(listed.success && listed.data.map((view) => view.owner)).toEqual([CLANKER]);
  });

  it("refuses a slice that wasn't added", async () => {
    const assigned = await assignSlice(workspace().ctx, IN_REPO, WRITE, {
      slice: id("slice-009"),
      agent: CLANKER,
      note: null,
    });
    expect(assigned).toMatchObject({
      success: false,
      error: { code: "SLICE_NOT_FOUND", message: "no slice slice-009: add it before assigning it" },
    });
  });
});
