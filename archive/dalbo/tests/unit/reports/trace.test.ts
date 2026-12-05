import { describe, expect, it } from "vitest";
import { buildReport } from "../../../src/commands/report.ts";
import { factId } from "../../../src/facts/store.ts";
import type { Fact } from "../../../src/facts/schema.ts";
import { as, dataOf } from "../../helpers/coord.ts";
import { COORD_FACTS, REPO, SLOT_FACTS } from "../../helpers/coordFacts.ts";
import { runEndedFact, runStartedFact } from "../../helpers/factStoreContract.ts";
import { reportContext, reportOf } from "../../helpers/reports.ts";

const trace = async (
  facts: readonly Fact[],
  narrow: { agent?: string; slice?: string; since?: string } = {},
) => {
  const { ctx } = await reportContext(facts);
  const ask = { name: "trace", since: narrow.since, project: undefined, ...narrow };
  return reportOf("trace", dataOf(await buildReport(ctx, "/repo", as(), ask))).data;
};

const AT = (minute: number) => `2026-12-03T10:0${String(minute)}:00.000Z`;
const HANDED = { ...COORD_FACTS.handOff, at: AT(1) };
const SENT = {
  ...COORD_FACTS.message,
  replyTo: null,
  body: "review c7/coord please",
  at: AT(2),
} as const;
const REPLY = {
  ...COORD_FACTS.message,
  from: "clanker-c7",
  to: "clanker-1",
  replyTo: factId(SENT),
  body: "on it",
  at: AT(3),
} as const;
const ACKED = {
  ...COORD_FACTS.ack,
  message: factId(SENT),
  by: "clanker-c7",
  at: "2026-12-03T10:02:30.000Z",
};
const REVIEWED = { ...COORD_FACTS.verdict, handOff: factId(HANDED), at: AT(4) };

describe("the trace report", () => {
  it("gives each event oldest first, who did it and to whom, and the links between them", async () => {
    const data = await trace([HANDED, SENT, REPLY, ACKED, REVIEWED]);
    expect(data.events.map((event) => [event.kind, event.agent, event.to])).toEqual([
      ["handOff", "clanker-1", null],
      ["message", "clanker-1", "clanker-c7"],
      ["ack", "clanker-c7", "clanker-1"],
      ["message", "clanker-c7", "clanker-1"],
      ["verdict", "clanker-1", "clanker-1"],
    ]);
    expect(data.events[1]?.fact).toMatchObject({ body: "review c7/coord please" });
    expect(data.links.map((link) => link.kind).toSorted()).toEqual([
      "acks",
      "replies-to",
      "reviews",
    ]);
    expect(data.agents).toEqual(["clanker-1", "clanker-c7"]);
  });
});

describe("the trace report: runs and slots", () => {
  it("links a run's end to its start, and slots' releases, renewals and serving to their claims", async () => {
    const start = runStartedFact({ owner: "clanker-c7" });
    const claim = { ...SLOT_FACTS.claim, waited: factId(SLOT_FACTS.waiting) };
    const data = await trace([
      start,
      runEndedFact({ run: factId(start) }),
      SLOT_FACTS.waiting,
      claim,
      { ...SLOT_FACTS.renewal, claim: factId(claim) },
      { ...SLOT_FACTS.release, claim: factId(claim) },
      SLOT_FACTS.resource,
    ]);
    expect(data.links.map((link) => link.kind).toSorted()).toEqual([
      "ends",
      "releases",
      "renews",
      "served",
    ]);
    const ended = data.events.find((event) => event.kind === "runEnded");
    expect(ended?.agent).toBe("clanker-c7");
  });
});

describe("the trace report: actors and filters", () => {
  it("names each kind's actor and slice", async () => {
    const data = await trace([
      COORD_FACTS.slice,
      COORD_FACTS.sliceUpdate,
      COORD_FACTS.sliceLink,
      COORD_FACTS.roadmapPlaced,
      COORD_FACTS.agentState,
      COORD_FACTS.role,
      COORD_FACTS.belief,
      { ...COORD_FACTS.verdict, handOff: "gone" },
      { ...COORD_FACTS.ack, message: "gone" },
      { ...SLOT_FACTS.release, claim: "gone" },
      { ...COORD_FACTS.message, to: "all", replyTo: null },
      runEndedFact({ run: "gone" }),
    ]);
    const of = (kind: string) => data.events.find((event) => event.kind === kind);
    expect(of("agentState")).toMatchObject({ agent: "clanker-c7", slice: "slice-283a" });
    expect(of("role")).toMatchObject({ agent: "clanker-1", to: "clanker-1" });
    expect(of("verdict")?.to).toBeNull();
    expect(of("ack")?.to).toBeNull();
    expect(of("release")?.to).toBeNull();
    expect(of("sliceLink")?.slice).toBe("slice-283a");
    expect(of("runEnded")?.agent).toBe("clanker-1");
    expect(data.links).toEqual([]);
    expect(data.agents).not.toContain("all");
  });

  it("narrows to one agent, one slice, or a window, linking only what it shows", async () => {
    const facts = [HANDED, SENT, REPLY, ACKED, REVIEWED, { ...COORD_FACTS.agentState, repo: REPO }];
    const c7 = await trace(facts, { agent: "clanker-c7" });
    expect(c7.events.every((event) => [event.agent, event.to].includes("clanker-c7"))).toBe(true);
    expect(c7.links.map((link) => link.kind).toSorted()).toEqual(["acks", "replies-to"]);
    expect((await trace(facts, { slice: "slice-999" })).events).toEqual([]);
    const late = await trace(facts, { since: "2026-12-03T10:03:30.000Z" });
    expect(late.events.map((event) => event.kind)).toEqual(["verdict"]);
    expect(late.links).toEqual([]);
  });
});
