import { describe, expect, it } from "vitest";
import { renderReport } from "../../../src/cli/renderReport.ts";
import { inStore } from "../../../src/commands/facts.ts";
import { buildReport } from "../../../src/commands/report.ts";
import type { ReportName } from "../../../src/reports/schema.ts";
import { as, dataOf } from "../../helpers/coord.ts";
import { COORD_FACTS, REPO } from "../../helpers/coordFacts.ts";
import { runStartedFact } from "../../helpers/factStoreContract.ts";
import { reportContext, reportOf } from "../../helpers/reports.ts";

const report = async <N extends ReportName>(
  name: N,
  facts?: Parameters<typeof reportContext>[0],
  repo?: string,
) => {
  const { ctx } = await reportContext(facts);
  const ask = { name, since: undefined, project: undefined, repo };
  return reportOf(name, dataOf(await buildReport(ctx, "/repo", as(), ask)));
};

describe("the team reports", () => {
  it("gives each agent of this repo: its state and age, roles, slots, hand-offs and inbox", async () => {
    const agents = await report("agents");
    expect(agents.repo).toBe(REPO);
    expect(agents.data.agents.map((agent) => agent.agent)).toEqual(["clanker-1", "clanker-c7"]);
    expect(agents.data.agents[1]).toMatchObject({
      state: "building",
      sinceMs: 300_000,
      holding: ["run"],
      unacked: 1,
    });
    expect(agents.data.byState).toEqual([
      { state: "building", count: 1 },
      { state: "unset", count: 1 },
    ]);
  });

  it("shows another repo's facts, or every repo's, when asked", async () => {
    const other = await report("agents", undefined, "another-repo");
    expect(other.repo).toBe("another-repo");
    expect(other.data.agents.map((agent) => [agent.agent, agent.state])).toEqual([
      ["clanker-1", null],
      ["clanker-c9", "building"],
    ]);
    const all = await report("agents", undefined, "all");
    expect(all.repo).toBeNull();
    expect(all.data.agents).toHaveLength(3);
  });

  it("names the runs an agent has going", async () => {
    const agents = await report("agents", [
      runStartedFact({ owner: "clanker-c7", pid: 4242 }),
      { ...COORD_FACTS.agentState },
    ]);
    expect(agents.data.agents[0]?.running).toHaveLength(1);
  });
});

describe("the beliefs report", () => {
  it("gives each belief by section with its observation and what has happened since", async () => {
    const beliefs = await report("beliefs");
    expect(beliefs.data).toMatchObject({
      newest: "2026-12-03T10:00:00.000Z",
      byConfidence: [
        { confidence: "assumed", count: 1 },
        { confidence: "verified", count: 1 },
      ],
    });
    const [deps, server] = beliefs.data.clankers[0]?.sections[0]?.beliefs ?? [];
    expect(server).toMatchObject({
      key: "dev-server",
      ageMs: 300_000,
      checked: "curl -sI localhost:4321 → 200",
      seen: "pid 4242",
      depends: ["branch:feature@f1", "slot:port:4321", "belief:deps"],
      evidence: { moved: [], related: [], runs: 2, lastRun: "unfinished", merges: 1 },
    });
    expect(deps).toMatchObject({
      key: "deps",
      depends: [],
      evidence: { related: ["dev-server set at 2026-12-03T10:00:00.000Z"], runs: 3, handOffs: 1 },
    });
    expect((await report("beliefs", [])).data).toEqual({
      newest: null,
      byConfidence: [],
      clankers: [],
    });
  });

  it("is printed with how each was checked, what it rests on, and what has happened since", async () => {
    const text = renderReport(await report("beliefs"));
    expect(text).toContain(
      "- the dev server is up on :4321 *(verified, 2026-12-03T10:00:00.000Z)* `dev-server`",
    );
    expect(text).toContain("    checked: curl -sI localhost:4321 → 200; seen: pid 4242");
    expect(text).toContain("    rests on: branch:feature@f1, slot:port:4321, belief:deps");
    expect(text).toContain("    since: 2 runs (last unfinished) · 1 merge · 5m 0s");
    expect(text).toContain("    checked: not said");
    expect(text).toContain("    rests on: nothing named");
  });
});

describe("the beliefs on the status page", () => {
  it("is ok while nothing a belief rests on has moved, and counts the assumed", async () => {
    expect((await report("status", [COORD_FACTS.belief])).data.beliefs).toEqual({
      level: "ok",
      count: 1,
      unsure: 0,
      moved: 0,
    });
  });

  it("warns when something a belief rests on has moved since it was stated", async () => {
    const moved = { ...COORD_FACTS.belief, depends: "branch:feature@aaaa" };
    expect((await report("status", [moved])).data.beliefs).toEqual({
      level: "warn",
      count: 1,
      unsure: 0,
      moved: 1,
    });
    const text = renderReport(await report("beliefs", [moved]));
    expect(text).toContain("    since: moved: branch:feature moved aaaa → f1 · 5m 0s");
  });
});

describe("a belief written with no author", () => {
  it("is printed without a by", async () => {
    const { ctx } = await reportContext([]);
    await inStore(ctx, "/repo", { kind: "sqlite", author: null }, (store) =>
      store.write([COORD_FACTS.belief]),
    );
    const ask = { name: "beliefs" as const, since: undefined, project: undefined, repo: undefined };
    const text = renderReport(
      reportOf("beliefs", dataOf(await buildReport(ctx, "/repo", as(), ask))),
    );
    expect(text).toContain("*(verified, 2026-12-03T10:00:00.000Z)* `dev-server`");
    expect(text).toContain("# (unsigned)");
  });
});
