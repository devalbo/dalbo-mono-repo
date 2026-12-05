import { describe, expect, it } from "vitest";
import {
  dependencyOf,
  type EvidenceFacts,
  evidenceOf,
  gitNowOf,
  NO_GIT,
} from "../../../src/commands/beliefEvidence.ts";
import type { Stored } from "../../../src/facts/schema.ts";
import { COORD_FACTS, MERGE_FACTS, SLOT_FACTS } from "../../helpers/coordFacts.ts";
import { runEndedFact, runStartedFact } from "../../helpers/factStoreContract.ts";
import { coordContext } from "../../helpers/coord.ts";

const STATED = "2026-12-03T10:00:00.000Z";
const LATER = "2026-12-03T11:00:00.000Z";

const stored = <T extends object>(fact: T, id: string) => ({ ...fact, id, author: "clanker-1" });

const NONE: EvidenceFacts = {
  runStarted: [],
  runEnded: [],
  mergeLanded: [],
  handOff: [],
  agentState: [],
  claim: [],
  release: [],
  belief: [],
};

const statedWith = (depends: string | null, section: string | null = "Now") => ({
  author: "clanker-1",
  key: "k",
  section,
  depends,
  at: STATED,
});

const belief = (key: string, statement: string | null, at = LATER): Stored<"belief"> =>
  stored({ ...COORD_FACTS.belief, key, section: "Now", statement, at }, `${key}@${at}`);

describe("dependencyOf", () => {
  it("reads each kind of dependency, and a pin on a branch or file", () => {
    expect(dependencyOf("branch:main@abc")).toEqual({ kind: "branch", name: "main", pin: "abc" });
    expect(dependencyOf("path:a/b.txt")).toEqual({ kind: "path", name: "a/b.txt", pin: null });
    expect(dependencyOf("slot:port:4321")).toEqual({ kind: "slot", name: "port:4321", pin: null });
    expect(dependencyOf("belief:deps")).toEqual({ kind: "belief", name: "deps", pin: null });
    expect(dependencyOf("port:4321")).toBeNull();
    expect(dependencyOf("slot:")).toBeNull();
    expect(dependencyOf("nothing")).toBeNull();
  });
});

describe("evidenceOf: what moved", () => {
  it("shows a branch or file moved or gone, and not one still where it was pinned", () => {
    const git = {
      branches: new Map([
        ["main", "def4567890"],
        ["same", "abc1234"],
        ["gone", undefined],
      ]),
      paths: new Map([["lock", "c0ffee"]]),
    };
    const depends = "branch:main@abc1234 branch:same@abc1234567 branch:gone@abc path:lock@beef";
    expect(evidenceOf(statedWith(depends), NONE, git).moved).toEqual([
      "branch:main moved abc1234 → def4567",
      "branch:gone is gone",
      "path:lock moved beef → c0ffee",
    ]);
  });
});

describe("evidenceOf: slots and beliefs it rests on", () => {
  it("shows a slot's latest claim or release since, and a belief it rests on set or dropped", () => {
    const claim = stored({ ...SLOT_FACTS.claim, resource: "port:4321", at: LATER }, "c1");
    const before = stored(
      { ...SLOT_FACTS.claim, resource: "port:4321", at: "2026-12-03T09:00:00.000Z" },
      "c0",
    );
    const facts = {
      ...NONE,
      claim: [claim, before],
      release: [
        stored({ ...SLOT_FACTS.release, claim: "c1", at: "2026-12-03T12:00:00.000Z" }, "r1"),
      ],
      belief: [belief("deps", null), belief("other", "set")],
    };
    const evidence = evidenceOf(
      statedWith("slot:port:4321 belief:deps belief:other slot:free"),
      facts,
      NO_GIT,
    );
    expect(evidence.moved).toEqual([
      "slot:port:4321 released by clanker-c7 at 2026-12-03T12:00:00.000Z",
      `belief:deps dropped at ${LATER}`,
      `belief:other set at ${LATER}`,
    ]);
    expect(evidenceOf(statedWith(null), facts, NO_GIT).moved).toEqual([]);
    const twice = {
      ...NONE,
      belief: [belief("deps", "again", "2026-12-03T10:30:00.000Z"), belief("deps", null)],
    };
    expect(evidenceOf(statedWith("belief:deps"), twice, NO_GIT).moved).toEqual([
      `belief:deps dropped at ${LATER}`,
    ]);
  });
});

describe("evidenceOf: activity since", () => {
  it("counts runs since and how the latest ended, merges landed, hand-offs and agent changes", () => {
    const run = runStartedFact({ at: LATER });
    const runId = "run-later";
    const facts: EvidenceFacts = {
      ...NONE,
      runStarted: [
        stored(runStartedFact({ at: "2026-12-03T09:00:00.000Z" }), "early"),
        stored(run, runId),
      ],
      runEnded: [stored({ ...runEndedFact(), run: runId }, "end")],
      mergeLanded: [
        stored({ ...MERGE_FACTS.mergeLanded, at: LATER }, "m1"),
        stored({ ...MERGE_FACTS.mergeLanded, outcome: "refused", at: LATER }, "m2"),
      ],
      handOff: [stored({ ...COORD_FACTS.handOff, at: LATER }, "h1")],
      agentState: [stored({ ...COORD_FACTS.agentState, at: LATER }, "a1")],
      belief: [
        belief("near", "set"),
        belief("k", "again"),
        { ...belief("far", "set"), section: "Other" },
      ],
    };
    expect(evidenceOf(statedWith(null), facts, NO_GIT)).toEqual({
      moved: [],
      related: [`near set at ${LATER}`],
      runs: 1,
      lastRun: "passed",
      merges: 1,
      handOffs: 1,
      agentChanges: 1,
    });
    const unended = { ...facts, runEnded: [] };
    expect(evidenceOf(statedWith(null), unended, NO_GIT).lastRun).toBe("unfinished");
    expect(evidenceOf(statedWith(null), NONE, NO_GIT)).toMatchObject({ runs: 0, lastRun: null });
  });
});

describe("gitNowOf", () => {
  it("reads only the branches and files the beliefs name, each once", async () => {
    const lastCommits = new Map([["lock", "c0ffee"]]);
    const { ctx } = coordContext({ git: { lastCommits } });
    const now = await gitNowOf(ctx, "/repo", [
      { depends: "branch:feature@f1 path:lock@beef slot:run" },
      { depends: "branch:feature@f0 branch:nope@1" },
      { depends: null },
    ]);
    expect([...now.branches]).toEqual([
      ["feature", "f1"],
      ["nope", undefined],
    ]);
    expect([...now.paths]).toEqual([["lock", "c0ffee"]]);
  });
});

describe("evidenceOf: another clanker's beliefs", () => {
  it("follows another clanker's belief only when named as clanker/key, and leaves theirs out of related", () => {
    const theirs = { ...belief("deps", null), author: "clanker-c7" };
    const facts = { ...NONE, belief: [theirs, { ...belief("near", "set"), author: "clanker-c7" }] };
    expect(evidenceOf(statedWith("belief:deps"), facts, NO_GIT).moved).toEqual([]);
    expect(evidenceOf(statedWith("belief:clanker-c7/deps"), facts, NO_GIT)).toMatchObject({
      moved: [`belief:clanker-c7/deps dropped at ${LATER}`],
      related: [],
    });
  });
});
