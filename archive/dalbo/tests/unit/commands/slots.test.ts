import { describe, expect, it } from "vitest";
import { listSlots, setSlots } from "../../../src/commands/slotList.ts";
import { claimingOf, claimSlot, releaseSlot, renewSlot } from "../../../src/commands/slots.ts";
import { as, coordContext, dataOf, HERE } from "../../helpers/coord.ts";

const A = as("clanker-a");
const B = as("clanker-b");
const ask = {
  resource: "run",
  pid: null,
  leaseMs: 60_000,
  waitMs: null,
  everyMs: 1000,
  note: null,
};

describe("claim and release", () => {
  it("takes a free slot, refuses when full, and frees it on release", async () => {
    const { ctx } = coordContext();
    const first = dataOf(await claimSlot(ctx, HERE, A, ask));
    expect(first).toMatchObject({ resource: "run", holders: [] });
    expect(first.claim).not.toBeNull();
    expect(dataOf(await claimSlot(ctx, HERE, B, ask))).toMatchObject({
      claim: null,
      holders: ["clanker-a"],
    });
    expect(dataOf(await releaseSlot(ctx, HERE, A, "run"))).toEqual([first.claim]);
    expect(dataOf(await claimSlot(ctx, HERE, B, ask)).claim).not.toBeNull();
  });
});

describe("claim: slots and waiting", () => {
  it("gives as many slots as the resource has, whatever store is named", async () => {
    const fake = coordContext();
    const { ctx } = fake;
    await setSlots(
      ctx,
      HERE,
      { ...A, store: "evolu" },
      { resource: "run", slots: "2", note: "two" },
    );
    expect(dataOf(await claimSlot(ctx, HERE, A, ask)).claim).not.toBeNull();
    expect(dataOf(await claimSlot(ctx, HERE, B, ask)).claim).not.toBeNull();
    expect(dataOf(await claimSlot(ctx, HERE, as("clanker-c"), ask)).claim).toBeNull();
    expect(fake.facts.opened.every((open) => open.choice.kind === "sqlite")).toBe(true);
    const [run] = dataOf(await listSlots(ctx, HERE, as()));
    expect(run).toMatchObject({ resource: "run", slots: 2, note: "two" });
    expect(run?.held.map((claim) => claim.holder)).toEqual(["clanker-a", "clanker-b"]);
  });
});

describe("claim: waiting in line", () => {
  it("waits in line, and takes the slot once it's given back", async () => {
    let sleeps = 0;
    const fake = coordContext({
      alive: [4242],
      onSleep: async () => {
        sleeps += 1;
        if (sleeps === 1) {
          const [view] = dataOf(await listSlots(fake.ctx, HERE, as()));
          expect(view?.waiters.map((wait) => wait.holder)).toEqual(["clanker-b"]);
          await releaseSlot(fake.ctx, HERE, A, "run");
        }
      },
    });
    await claimSlot(fake.ctx, HERE, A, ask);
    const told: string[][] = [];
    const waited = dataOf(
      await claimSlot(fake.ctx, HERE, B, {
        ...ask,
        waitMs: 60_000,
        onWait: (holders) => {
          told.push([...holders]);
        },
      }),
    );
    expect(waited.claim).not.toBeNull();
    expect(told).toEqual([["clanker-a"]]);
    const [view] = dataOf(await listSlots(fake.ctx, HERE, as()));
    expect(view?.waiters).toEqual([]);
    expect(view?.held[0]?.waited).not.toBeNull();
  });

  it("gives up waiting when the time runs out, never sleeping past it", async () => {
    const fake = coordContext({ clock: [0, 0, 0, 0, 0, 3000, 3000, 6000] });
    await claimSlot(fake.ctx, HERE, A, { ...ask, leaseMs: null });
    const waited = dataOf(
      await claimSlot(fake.ctx, HERE, B, { ...ask, waitMs: 5000, everyMs: 4000 }),
    );
    expect(waited).toMatchObject({ claim: null, holders: ["clanker-a"] });
    expect(fake.slept).toEqual([2000]);
  });
});

describe("release and its refusals", () => {
  it("releases one claim by id, anyone's; and says when there's none", async () => {
    const { ctx } = coordContext();
    const claim = dataOf(await claimSlot(ctx, HERE, A, ask)).claim ?? "";
    expect(await releaseSlot(ctx, HERE, B, "run")).toMatchObject({
      error: { code: "ID_NOT_FOUND" },
    });
    expect(dataOf(await releaseSlot(ctx, HERE, B, claim.slice(0, 6)))).toEqual([claim]);
    expect(await releaseSlot(ctx, HERE, B, "")).toMatchObject({
      error: { code: "ID_NOT_FOUND" },
    });
  });

  it("needs an author and a workspace", async () => {
    const { ctx } = coordContext();
    expect(await claimSlot(ctx, HERE, as(), ask)).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
    expect(await claimSlot(ctx, HERE, as("Bad"), ask)).toMatchObject({
      error: { code: "AUTHOR_INVALID" },
    });
    expect(await claimSlot(ctx, "/nowhere", A, ask)).toMatchObject({
      error: { code: "ROOT_NOT_FOUND" },
    });
    expect(await setSlots(ctx, HERE, A, { resource: "run", slots: "0" })).toMatchObject({
      error: { code: "FACT_INVALID" },
    });
    expect(await setSlots(ctx, HERE, A, { resource: "run" })).toMatchObject({
      error: { code: "FACT_INVALID" },
    });
  });
});

describe("claimingOf", () => {
  const given = {
    resource: "run",
    wait: false,
    timeout: undefined,
    every: undefined,
    forMinutes: undefined,
    pid: undefined,
    note: undefined,
  };

  it("holds for an hour, or while a process runs; waits ten minutes when asked", () => {
    expect(dataOf(claimingOf(given))).toEqual({
      resource: "run",
      pid: null,
      leaseMs: 3_600_000,
      waitMs: null,
      everyMs: 5000,
      note: null,
    });
    expect(dataOf(claimingOf({ ...given, pid: "7", wait: true, note: "n" }))).toMatchObject({
      pid: 7,
      leaseMs: null,
      waitMs: 600_000,
      note: "n",
    });
    expect(
      dataOf(claimingOf({ ...given, wait: true, timeout: "3", every: "0", forMinutes: "2" })),
    ).toMatchObject({ waitMs: 3000, everyMs: 100, leaseMs: 120_000 });
  });

  it("refuses no resource, or numbers that aren't", () => {
    expect(claimingOf({ ...given, resource: undefined })).toMatchObject({ success: false });
    expect(claimingOf({ ...given, pid: "me" })).toMatchObject({ success: false });
    expect(claimingOf({ ...given, forMinutes: "-1" })).toMatchObject({ success: false });
  });
});

describe("renew", () => {
  it("moves your leased claims' end, by resource or by id, as the slots then show", async () => {
    const { ctx } = coordContext();
    const held = dataOf(await claimSlot(ctx, HERE, A, ask)).claim ?? "";
    const renewed = dataOf(await renewSlot(ctx, HERE, A, { target: "run", forMinutes: "120" }));
    expect(renewed.claims).toEqual([held]);
    const [run] = dataOf(await listSlots(ctx, HERE, as()));
    expect(run?.held[0]?.expires).toBe(renewed.expires);
    const byId = dataOf(
      await renewSlot(ctx, HERE, B, { target: held.slice(0, 6), forMinutes: undefined }),
    );
    expect(Date.parse(byId.expires) - Date.parse(renewed.expires)).toBeLessThan(0);
  });

  it("refuses a claim with no lease, a bad --for, and a claim not held", async () => {
    const { ctx } = coordContext({ alive: [1] });
    await claimSlot(ctx, HERE, A, { ...ask, leaseMs: null, pid: 1 });
    expect(await renewSlot(ctx, HERE, A, { target: "run", forMinutes: "5" })).toMatchObject({
      error: { code: "NOT_LEASED" },
    });
    expect(await renewSlot(ctx, HERE, A, { target: "run", forMinutes: "0" })).toMatchObject({
      error: { code: "TIMEOUT_INVALID" },
    });
    expect(await renewSlot(ctx, HERE, A, { target: "deploy", forMinutes: "5" })).toMatchObject({
      error: { code: "ID_NOT_FOUND" },
    });
    expect(await renewSlot(ctx, HERE, A, { target: undefined, forMinutes: "5" })).toMatchObject({
      error: { code: "ID_NOT_FOUND" },
    });
  });
});
