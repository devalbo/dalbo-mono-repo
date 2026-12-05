import { describe, expect, it } from "vitest";
import { runCli } from "../../../src/cli/main.ts";
import { listRoadmap } from "../../../src/commands/roadmap.ts";
import { placeSlice, updateSlice } from "../../../src/commands/slices.ts";
import { assignSlice, defineSlice, linkSlice } from "../../../src/commands/sliceWrites.ts";
import { as, coordContext, dataOf, drawAreas, HERE } from "../../helpers/coord.ts";

const ME = as("clanker-1");

const added = async (ctx: ReturnType<typeof coordContext>["ctx"], given: object) =>
  dataOf(await defineSlice(ctx, HERE, ME, { name: "n", ...given })).slice;

const waits = (ctx: ReturnType<typeof coordContext>["ctx"], slice: string, target: string) =>
  linkSlice(ctx, HERE, ME, { slice, kind: "waits-on", target, remove: false });

describe("slice add: ids from dalbo", () => {
  it("takes the next number, never reused, and a parent's next child, alternating", async () => {
    const { ctx } = await drawAreas(coordContext(), "web");
    expect(await added(ctx, {})).toBe("slice-001");
    expect(await added(ctx, { slice: "slice-040" })).toBe("slice-040");
    dataOf(await waits(ctx, "slice-040", "slice-001"));
    dataOf(await placeSlice(ctx, HERE, ME, { slice: "slice-040" }));
    dataOf(
      await linkSlice(ctx, HERE, ME, {
        slice: "slice-040",
        kind: "affects",
        target: "web",
        remove: false,
      }),
    );
    expect(await added(ctx, {})).toBe("slice-041");
    dataOf(await updateSlice(ctx, HERE, ME, { slice: "slice-041", state: "dropped" }));
    expect(await added(ctx, {})).toBe("slice-042");
    expect(await added(ctx, { parent: "slice-040" })).toBe("slice-040a");
    expect(await added(ctx, { parent: "slice-040" })).toBe("slice-040b");
    expect(await added(ctx, { parent: "slice-040a" })).toBe("slice-040a1");
    expect(await added(ctx, { parent: "slice-040a1" })).toBe("slice-040a1a");
    expect(await added(ctx, { slice: "slice-040b", name: "renamed" })).toBe("slice-040b");
  });
});

describe("slice add: ids refused", () => {
  it("refuses a parent not added, one that doesn't match the id, or a 27th child", async () => {
    const { ctx } = coordContext();
    expect(await defineSlice(ctx, HERE, ME, { name: "n", parent: "slice-009" })).toMatchObject({
      error: {
        code: "SLICE_NOT_FOUND",
        message: "no slice slice-009 to be the parent: add it first",
      },
    });
    expect(await defineSlice(ctx, HERE, ME, { slice: "slice-009a", name: "n" })).toMatchObject({
      error: { code: "SLICE_NOT_FOUND" },
    });
    await added(ctx, { slice: "slice-009" });
    expect(
      await defineSlice(ctx, HERE, ME, { slice: "slice-009a", name: "n", parent: "slice-001" }),
    ).toMatchObject({
      error: {
        code: "SLICE_INVALID",
        message: "slice-009a's parent is slice-009, by its id; leave --parent out",
      },
    });
    expect(
      await defineSlice(ctx, HERE, ME, { slice: "slice-009", name: "n", parent: "slice-001" }),
    ).toMatchObject({
      error: { message: "slice-009's parent is none, by its id; leave --parent out" },
    });
    for (const _ of Array.from({ length: 26 })) {
      await added(ctx, { parent: "slice-009" });
    }
    expect(await defineSlice(ctx, HERE, ME, { name: "n", parent: "slice-009" })).toMatchObject({
      error: {
        code: "SLICE_INVALID",
        message: "slice-009 has 26 children already: a-z are all taken",
      },
    });
  });
});

describe("slice link: dependencies between slices", () => {
  it("refuses a wait on a slice not added, and one that closes a loop", async () => {
    const { ctx } = coordContext();
    await added(ctx, {});
    await added(ctx, { parent: "slice-001" });
    await added(ctx, {});
    expect(await waits(ctx, "slice-002", "slice-009")).toMatchObject({
      error: { code: "SLICE_NOT_FOUND", message: "no slice slice-009: add it before linking it" },
    });
    expect(await waits(ctx, "slice-001a", "slice-001")).toMatchObject({
      error: {
        code: "SLICE_CYCLE",
        message:
          "slice-001a can't wait on slice-001: that closes a loop, slice-001a → slice-001 → slice-001a (a parent waits on its children)",
      },
    });
    dataOf(await waits(ctx, "slice-002", "slice-001a"));
    expect(await waits(ctx, "slice-001a", "slice-002")).toMatchObject({
      error: { code: "SLICE_CYCLE" },
    });
    dataOf(
      await linkSlice(ctx, HERE, ME, {
        slice: "slice-002",
        kind: "waits-on",
        target: "slice-001a",
        remove: true,
      }),
    );
    dataOf(await waits(ctx, "slice-001a", "slice-002"));
  });
});

describe("slice assign, and the roadmap", () => {
  it("assigns an added slice, and shows each agent what's left, ready or blocked", async () => {
    const { ctx } = coordContext();
    await added(ctx, { name: "base" });
    await added(ctx, { name: "on top" });
    await added(ctx, { name: "done" });
    dataOf(await waits(ctx, "slice-002", "slice-001"));
    dataOf(await assignSlice(ctx, HERE, ME, { slice: "slice-001", agent: "clanker-c7" }));
    dataOf(await assignSlice(ctx, HERE, ME, { slice: "slice-002", agent: "clanker-c7" }));
    dataOf(await updateSlice(ctx, HERE, ME, { slice: "slice-003", state: "completed" }));
    dataOf(await placeSlice(ctx, HERE, ME, { slice: "slice-002" }));
    expect(await assignSlice(ctx, HERE, ME, { slice: "slice-009", agent: "x" })).toMatchObject({
      error: { code: "SLICE_NOT_FOUND" },
    });
    const mine = dataOf(await listRoadmap(ctx, HERE, ME, "clanker-c7"));
    expect(mine.map(({ view }) => [view.slice, view.ready, view.blockedBy])).toEqual([
      ["slice-002", false, ["slice-001"]],
      ["slice-001", true, []],
    ]);
    expect(dataOf(await listRoadmap(ctx, HERE, ME, "nobody"))).toEqual([]);
    expect(await listRoadmap(ctx, "/nowhere", ME, "anyone")).toMatchObject({ success: false });
  });
});

describe("dalbo roadmap", () => {
  it("is printed one slice a line, with whose it is", async () => {
    const fake = coordContext();
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    const ONE = ["--author", "clanker-1"];
    expect(await run(["roadmap"])).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: nothing on the roadmap");
    await run(["slice", "add", "--name", "base", ...ONE]);
    await run(["slice", "add", "--name", "part", "--parent", "slice-001", ...ONE]);
    await run(["slice", "add", "--name", "next", ...ONE]);
    await run(["slice", "link", "slice-002", "--waits-on", "slice-001", ...ONE]);
    expect(await run(["slice", "assign", "slice-002", "clanker-c7", ...ONE])).toBe(0);
    expect(fake.printed.at(-1)).toMatch(/^dalbo: slice-002 assigned /u);
    await run(["slice", "place", "slice-002", ...ONE]);
    expect(await run(["roadmap"])).toBe(0);
    expect(fake.printed.at(-1)).toBe(
      [
        "1.  slice-002  blocked by slice-001  clanker-c7  next",
        "2.    slice-001a  ready  unassigned  part",
        "3.  slice-001  blocked by slice-001a  unassigned  base",
      ].join("\n"),
    );
    await run(["slice", "set", "slice-005", "--state", "planned", ...ONE]);
    expect(await run(["roadmap"])).toBe(0);
    expect(fake.printed.at(-1)).toContain("4.  slice-005  ready  unassigned  (not added)");
    expect(await run(["roadmap", "--agent", "clanker-c7"])).toBe(0);
    expect(fake.printed.at(-1)).toBe("1.  slice-002  blocked by slice-001  clanker-c7  next");
  });
});
