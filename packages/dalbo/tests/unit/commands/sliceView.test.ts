import { describe, expect, it } from "vitest";
import { assignSlice, defineSlice } from "../../../src/commands/sliceAdd.ts";
import { updateSlice } from "../../../src/commands/sliceSet.ts";
import { listSlices } from "../../../src/commands/sliceView.ts";
import { factId } from "../../../src/facts/store.ts";
import {
  ALL,
  asked,
  CLANKER,
  DEVALBO,
  id,
  IN_REPO,
  note,
  READ,
  set,
  WRITE,
  workspace,
} from "../../helpers/sliceCommands.ts";
import { sliceFact, sliceStartedFact, sliceUpdateFact } from "../../helpers/sliceFacts.ts";

describe("slices", () => {
  it("is empty before any slice is added", async () => {
    expect(await listSlices(workspace().ctx, IN_REPO, READ, ALL)).toEqual({
      success: true,
      data: [],
    });
  });

  it("shows each slice as its newest facts make it, by id", async () => {
    const fake = workspace();
    for (let n = 0; n < 10; n += 1) {
      await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    }
    await assignSlice(fake.ctx, IN_REPO, WRITE, {
      slice: id("slice-001"),
      agent: CLANKER,
      note: null,
    });
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "building" }));
    await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: id("slice-001"), note: note("halfway") }),
    );
    const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(listed.success && listed.data.map((view) => view.slice).slice(0, 3)).toEqual([
      "slice-001",
      "slice-002",
      "slice-003",
    ]);
    expect(listed.success && listed.data.at(-1)?.slice).toBe("slice-010");
    expect(listed.success && listed.data[0]).toEqual({
      slice: "slice-001",
      name: "promote the minimum from the archive",
      parent: null,
      plan: "docs/dalbo/plans/slice-001-promote-minimum.md",
      started: null,
      state: "building",
      owner: CLANKER,
      note: "halfway",
      at: "2026-12-05T23:00:12.000Z",
    });
  });
});

describe("slices: what's shown", () => {
  it("shows a slice that was only updated, never added, with no name", async () => {
    const update = sliceUpdateFact({ repo: "dalbo-mono-repo", slice: "slice-005" });
    const withUpdate = workspace();
    withUpdate.rows.sqlite.set(factId(update), { fact: update, author: DEVALBO });
    const shown = await listSlices(withUpdate.ctx, IN_REPO, READ, ALL);
    expect(shown.success && shown.data).toEqual([
      {
        slice: "slice-005",
        name: null,
        parent: null,
        plan: null,
        started: null,
        state: "building",
        owner: CLANKER,
        note: null,
        at: "2026-12-05T23:12:20.614Z",
      },
    ]);
  });
});

describe("slices: a slice started", () => {
  it("shows how it started, and its started plan in place of slice add's", async () => {
    const fake = workspace();
    const facts = [sliceFact(), sliceStartedFact()];
    for (const fact of facts) {
      fake.rows.sqlite.set(factId(fact), { fact, author: DEVALBO });
    }
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(shown.success && shown.data[0]).toMatchObject({
      slice: "slice-001",
      plan: "docs/dalbo/plans/slice-001-promote-the-minimum.md",
      started: {
        branch: "slice-001-promote-the-minimum",
        plan: "docs/dalbo/plans/slice-001-promote-the-minimum.md",
        planBlob: "89abcdef0123456789abcdef0123456789abcdef",
        at: "2026-12-05T23:11:02.117Z",
      },
      at: "2026-12-05T23:11:02.117Z",
    });
  });

  it("holds to its first start, should a second be written anyway", async () => {
    const fake = workspace();
    const later = sliceStartedFact({
      branch: "slice-001-again",
      plan: "docs/dalbo/plans/slice-001-again.md",
      at: "2026-12-06T09:00:00.000Z",
    });
    for (const fact of [later, sliceStartedFact()]) {
      fake.rows.sqlite.set(factId(fact), { fact, author: DEVALBO });
    }
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(shown.success && shown.data[0]?.started?.branch).toBe("slice-001-promote-the-minimum");
    expect(shown.success && shown.data[0]?.name).toBeNull();
  });
});

describe("slices: filters and stores", () => {
  it("shows only those in a state, with an owner, or both", async () => {
    const fake = workspace();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "building" }));
    await assignSlice(fake.ctx, IN_REPO, WRITE, {
      slice: id("slice-002"),
      agent: CLANKER,
      note: null,
    });
    const ids = async (filter: Parameters<typeof listSlices>[3]) => {
      const listed = await listSlices(fake.ctx, IN_REPO, READ, filter);
      return listed.success ? listed.data.map((view) => view.slice) : [];
    };
    expect(await ids({ state: "building", owner: null })).toEqual(["slice-001"]);
    expect(await ids({ state: null, owner: CLANKER })).toEqual(["slice-002"]);
    expect(await ids({ state: "building", owner: CLANKER })).toEqual([]);
  });

  it("reads the store picked, and says why it can't", async () => {
    const fake = workspace();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const fromEvolu = await listSlices(
      fake.ctx,
      IN_REPO,
      { ...READ, store: "evolu", author: DEVALBO },
      ALL,
    );
    expect(fromEvolu.success && fromEvolu.data.map((view) => view.slice)).toEqual(["slice-001"]);
    expect(await listSlices(fake.ctx, IN_REPO, { ...READ, store: "evolu" }, ALL)).toMatchObject({
      success: false,
      error: { code: "AUTHOR_REQUIRED" },
    });
  });
});
