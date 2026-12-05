import { describe, expect, it } from "vitest";
import { succeeded } from "../../../src/commands/result.ts";
import { agentNameOf, withRunSlot } from "../../../src/commands/runSlot.ts";
import { listSlots, setSlots } from "../../../src/commands/slotList.ts";
import { claimSlot } from "../../../src/commands/slots.ts";
import { as, coordContext, dataOf, HERE } from "../../helpers/coord.ts";

const held = async (ctx: Parameters<typeof listSlots>[0]) =>
  dataOf(await listSlots(ctx, HERE, as())).flatMap((view) => view.held.map((c) => c.holder));

describe("withRunSlot", () => {
  it("just runs the body when no run resource is defined", async () => {
    const { ctx } = coordContext();
    expect(await withRunSlot(ctx, "/repo", "repo", () => Promise.resolve(succeeded(1)))).toEqual(
      succeeded(1),
    );
    expect(await held(ctx)).toEqual([]);
  });

  it("holds a run slot for the body, as its process, and gives it back after", async () => {
    const { ctx } = coordContext({ alive: [4242] });
    await setSlots(ctx, HERE, as("clanker-1"), { resource: "run", slots: "1" });
    const during = await withRunSlot(ctx, "/repo", "repo", async () => succeeded(await held(ctx)));
    expect(during).toEqual(succeeded(["repo"]));
    expect(await held(ctx)).toEqual([]);
    await expect(
      withRunSlot(ctx, "/repo", "repo", () => Promise.reject(new Error("moon died"))),
    ).rejects.toThrow("moon died");
    expect(await held(ctx)).toEqual([]);
  });

  it("waits for a slot, saying who holds it, and gives up after an hour", async () => {
    const fake = coordContext({ clock: [0, 0, 0, 0, 0, 0, 0, 0, 3_600_000] });
    const { ctx } = fake;
    await setSlots(ctx, HERE, as("clanker-1"), { resource: "run", slots: "1" });
    await claimSlot(ctx, HERE, as("clanker-a"), {
      resource: "run",
      pid: null,
      leaseMs: null,
      waitMs: null,
      everyMs: 1,
      note: null,
    });
    const result = await withRunSlot(ctx, "/repo", "repo", () => Promise.resolve(succeeded(1)));
    expect(result).toMatchObject({ error: { code: "SLOT_BUSY" } });
    expect(fake.printed).toEqual(["dalbo: waiting for run, held by clanker-a"]);
  });
});

describe("agentNameOf", () => {
  it("makes a folder's name an agent's", () => {
    expect(agentNameOf("site-devalbo.com")).toBe("site-devalbo-com");
    expect(agentNameOf("..Weird Name")).toBe("weird-name");
    expect(agentNameOf("...")).toBe("dalbo");
    expect(agentNameOf("x".repeat(40))).toHaveLength(31);
  });
});
