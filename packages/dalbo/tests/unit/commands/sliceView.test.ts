import { describe, expect, it } from "vitest";
import { assignSlice, defineSlice } from "../../../src/commands/sliceAdd.ts";
import { updateSlice } from "../../../src/commands/sliceSet.ts";
import { listSlices } from "../../../src/commands/sliceView.ts";
import { sliceNameSchema } from "../../../src/facts/sliceSchema.ts";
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
import { sliceUpdateFact } from "../../helpers/sliceFacts.ts";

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
    const renamed = sliceNameSchema.parse("the minimum");
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ slice: id("slice-001"), name: renamed }));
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
      name: "the minimum",
      parent: null,
      plan: "docs/dalbo/plans/slice-001-promote-minimum.md",
      state: "building",
      owner: CLANKER,
      note: "halfway",
      at: "2026-12-05T23:00:13.000Z",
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
        state: "building",
        owner: CLANKER,
        note: null,
        at: "2026-12-05T23:12:20.614Z",
      },
    ]);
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
