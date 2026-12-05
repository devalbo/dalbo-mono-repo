import { describe, expect, it } from "vitest";
import { mayClaim, type SlotFacts, viewResources } from "../../../src/commands/slotView.ts";
import type { Stored } from "../../../src/facts/schema.ts";

const NOW = "2026-12-03T10:00:00.000Z";
const here = { machine: "box", isAlive: (pid: number) => pid === 1, now: NOW };

const claim = (id: string, fields: Partial<Stored<"claim">> = {}): Stored<"claim"> => ({
  id,
  author: null,
  resource: "run",
  holder: id,
  machine: "box",
  pid: null,
  expires: null,
  waited: null,
  note: null,
  at: NOW,
  ...fields,
});
const waiting = (id: string, fields: Partial<Stored<"waiting">> = {}): Stored<"waiting"> => ({
  id,
  author: null,
  resource: "run",
  holder: id,
  machine: "box",
  pid: null,
  expires: null,
  at: NOW,
  ...fields,
});
const facts = (more: Partial<SlotFacts>): SlotFacts => ({
  resource: [],
  claim: [],
  waiting: [],
  renewal: [],
  release: [],
  ...more,
});

describe("viewResources", () => {
  it("holds a claim while its lease runs and its process here lives; elsewhere, it can't tell", () => {
    const [run] = viewResources(
      facts({
        claim: [
          claim("live-pid", { pid: 1 }),
          claim("dead-pid", { pid: 2 }),
          claim("other-machine", { pid: 2, machine: "far" }),
          claim("leased", { expires: "2026-12-03T11:00:00.000Z" }),
          claim("lapsed", { expires: "2026-12-03T09:00:00.000Z" }),
          claim("released"),
        ],
        release: [{ id: "r", author: null, claim: "released", by: "x", at: NOW }],
      }),
      here,
    );
    expect(run?.held.map((each) => each.id).toSorted()).toEqual([
      "leased",
      "live-pid",
      "other-machine",
    ]);
    expect(run?.slots).toBe(1);
  });

  it("keeps waiters in line until their claim, or their process, ends", () => {
    const [run] = viewResources(
      facts({
        waiting: [
          waiting("second", { at: "2026-12-03T09:59:59.000Z" }),
          waiting("first", { at: "2026-12-03T09:59:58.000Z" }),
          waiting("served"),
          waiting("gone", { pid: 2 }),
        ],
        claim: [claim("c", { waited: "served" })],
      }),
      here,
    );
    expect(run?.waiters.map((each) => each.id)).toEqual(["first", "second"]);
  });
});

/** A two-slot resource with this many held and these in line. */
const view = (held: number, waiters: readonly string[]) => ({
  resource: "run",
  slots: 2,
  category: null,
  note: null,
  defined: true,
  held: Array.from({ length: held }, (_, index) => claim(String(index))),
  waiters: waiters.map((id) => waiting(id)),
});

describe("mayClaim", () => {
  it("lets a claimant take a slot only when free slots outnumber those in line before it", () => {
    expect(mayClaim(undefined, null)).toBe(true);
    expect(mayClaim(view(1, []), null)).toBe(true);
    expect(mayClaim(view(1, ["w"]), null)).toBe(false);
    expect(mayClaim(view(1, ["w"]), "w")).toBe(true);
    expect(mayClaim(view(0, ["w1", "w2"]), "w2")).toBe(true);
    expect(mayClaim(view(1, ["w1", "w2"]), "w2")).toBe(false);
  });
});

const renewal = (claimId: string, expires: string, at: string): Stored<"renewal"> => ({
  id: `${claimId}@${at}`,
  author: null,
  claim: claimId,
  by: "x",
  expires,
  at,
});

describe("viewResources: renewals", () => {
  it("holds a lapsed claim its latest renewal moved on, and drops one renewed too short", () => {
    const [run] = viewResources(
      facts({
        claim: [
          claim("renewed", { expires: "2026-12-03T09:30:00.000Z" }),
          claim("cut", { expires: "2026-12-03T11:00:00.000Z" }),
        ],
        renewal: [
          renewal("renewed", "2026-12-03T09:45:00.000Z", "2026-12-03T09:20:00.000Z"),
          renewal("renewed", "2026-12-03T10:30:00.000Z", "2026-12-03T09:40:00.000Z"),
          renewal("cut", "2026-12-03T09:50:00.000Z", "2026-12-03T09:40:00.000Z"),
        ],
      }),
      here,
    );
    expect(run?.held.map((each) => [each.id, each.expires])).toEqual([
      ["renewed", "2026-12-03T10:30:00.000Z"],
    ]);
  });
});
