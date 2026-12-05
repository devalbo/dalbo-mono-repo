import { describe, expect, it } from "vitest";
import { runCli } from "../../../src/cli/main.ts";
import { succeeded } from "../../../src/commands/result.ts";
import { withSlot } from "../../../src/commands/runSlot.ts";
import {
  CATEGORIES,
  categoryOf,
  type SlotFacts,
  viewCategories,
  viewResources,
} from "../../../src/commands/slotView.ts";
import { listSlots, setSlots } from "../../../src/commands/slotList.ts";
import type { Stored } from "../../../src/facts/schema.ts";
import { as, coordContext, dataOf, HERE } from "../../helpers/coord.ts";

const NOW = "2026-12-03T10:00:00.000Z";
const here = { machine: "box", isAlive: () => true, now: NOW };

const defined = (resource: string, slots: number, note: string | null = null) =>
  ({
    id: `${resource}@${String(slots)}`,
    author: null,
    resource,
    slots,
    note,
    at: NOW,
  }) satisfies Stored<"resource">;

const claimOn = (resource: string): Stored<"claim"> => ({
  id: `c-${resource}`,
  author: null,
  resource,
  holder: "clanker-1",
  machine: "box",
  pid: null,
  expires: null,
  waited: null,
  note: null,
  at: NOW,
});

const facts = (more: Partial<SlotFacts>): SlotFacts => ({
  resource: [],
  claim: [],
  waiting: [],
  renewal: [],
  release: [],
  ...more,
});

describe("categories of things to lock", () => {
  it("reads a resource's category from the text before its first colon", () => {
    expect(categoryOf("worktree:/repo-merge")).toBe("worktree");
    expect(categoryOf("port:4321:tcp")).toBe("port");
    expect(["run", ":x", "schema:"].map((name) => categoryOf(name))).toEqual([null, null, null]);
  });

  it("defines a resource by its own definition, else its category's, else as a lock", () => {
    const views = viewResources(
      facts({
        resource: [
          defined("port:", 1, "one server a port"),
          defined("schema:facts", 2),
          defined("schema:", 1),
        ],
        claim: [claimOn("port:4321"), claimOn("deploy"), claimOn("schema:facts")],
      }),
      here,
    );
    expect(
      views.map(({ resource, category, slots, note, defined: own }) => [
        resource,
        category,
        slots,
        note,
        own,
      ]),
    ).toEqual([
      ["deploy", null, 1, null, false],
      ["port:4321", "port", 1, "one server a port", true],
      ["schema:facts", "schema", 2, null, true],
    ]);
  });

  it("lists the known categories, the defined ones, and those only used", () => {
    const views = viewCategories(
      facts({ resource: [defined("port:", 3, "dev servers")], claim: [claimOn("gpu:0")] }),
    );
    expect(views.map((view) => [view.category, view.slots, view.defined])).toEqual([
      ["gpu", 1, false],
      ["port", 3, true],
      ["schema", 1, false],
      ["worktree", 1, false],
    ]);
    expect(views.find((view) => view.category === "port")?.note).toBe("dev servers");
    expect(views.find((view) => view.category === "schema")?.note).toBe(CATEGORIES["schema"]);
    expect(views.find((view) => view.category === "gpu")?.note).toBeNull();
  });
});

describe("categories in use", () => {
  it("holds a slot defined only through its category, when only a defined one is held", async () => {
    const { ctx } = coordContext({ alive: [4242] });
    const hold = {
      resource: "schema:facts",
      holder: "clanker-1",
      note: "migrate",
      onlyIfDefined: true,
    };
    const holders = async () =>
      dataOf(await listSlots(ctx, HERE, as())).flatMap((view) => view.held.map((c) => c.holder));
    expect(await withSlot(ctx, "/repo", hold, async () => succeeded(await holders()))).toEqual(
      succeeded([]),
    );
    dataOf(await setSlots(ctx, HERE, as("clanker-1"), { resource: "schema:", slots: "1" }));
    expect(await withSlot(ctx, "/repo", hold, async () => succeeded(await holders()))).toEqual(
      succeeded(["clanker-1"]),
    );
  });

  it("prints the categories with dalbo slots categories, and sets one with a trailing colon", async () => {
    const fake = coordContext();
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    expect(
      await run(["slots", "set", "port:", "2", "--note", "dev servers", "--author", "c"]),
    ).toBe(0);
    expect(await run(["claim", "gpu:0", "--author", "c"])).toBe(0);
    expect(await run(["slots", "categories"])).toBe(0);
    expect(fake.printed.at(-1)).toBe(
      [
        "gpu:<…>  lock each (not defined)",
        "port:<…>  2 slots each: dev servers",
        `schema:<…>  lock each (not defined): ${String(CATEGORIES["schema"])}`,
        `worktree:<…>  lock each (not defined): ${String(CATEGORIES["worktree"])}`,
      ].join("\n"),
    );
    expect(await runCli(fake.ctx, ["slots", "categories"], "/nowhere")).toBe(2);
  });
});
