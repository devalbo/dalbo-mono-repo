import { describe, expect, it } from "vitest";
import { handOff, listHandOffs, review } from "../../../src/commands/handOffs.ts";
import { listAgents, setAgent, setRole } from "../../../src/commands/team.ts";
import { as, coordContext, dataOf, HERE } from "../../helpers/coord.ts";
import { fakeRepo } from "../../helpers/fakeRepo.ts";

describe("agents", () => {
  it("shows each agent's latest state, and the roles it holds now", async () => {
    const { ctx } = coordContext();
    const c7 = as("clanker-c7");
    await setAgent(ctx, HERE, c7, { state: "building", slice: "slice-001", branch: "c7/x" });
    await setAgent(ctx, HERE, c7, { state: "handed-off", note: "over to review" });
    await setRole(ctx, HERE, c7, { action: "grant", agent: "clanker-1", role: "coordinator" });
    await setRole(ctx, HERE, c7, { action: "grant", agent: "clanker-1", role: "reviewer" });
    await setRole(ctx, HERE, c7, { action: "revoke", agent: "clanker-1", role: "reviewer" });
    expect(dataOf(await listAgents(ctx, HERE, as()))).toEqual([
      {
        agent: "clanker-1",
        state: null,
        slice: null,
        branch: null,
        note: null,
        at: null,
        roles: ["coordinator"],
      },
      {
        agent: "clanker-c7",
        state: "handed-off",
        slice: null,
        branch: null,
        note: "over to review",
        at: "2026-12-03T10:00:01.000Z",
        roles: [],
      },
    ]);
    expect(await listAgents(ctx, "/nowhere", as())).toMatchObject({ success: false });
  });

  it("refuses a state it doesn't know", async () => {
    const { ctx } = coordContext();
    expect(await setAgent(ctx, HERE, as("a"), { state: "napping" })).toMatchObject({
      error: { code: "FACT_INVALID" },
    });
  });
});

describe("hand-offs", () => {
  it("hands off this folder's branch at its head, and shows the latest verdict on it", async () => {
    const { ctx } = coordContext({ git: { head: "abc1234" } });
    const c7 = as("clanker-c7");
    const handed = dataOf(
      await handOff(ctx, "/repo", c7, { risk: "low", slice: "slice-001", docsOnly: true }),
    );
    await review(ctx, HERE, as("clanker-1"), {
      handOff: handed.id.slice(0, 6),
      verdict: "changes-requested",
      commit: "old0000",
      note: "tests",
    });
    const [view] = dataOf(await listHandOffs(ctx, HERE, as(), true));
    expect(view).toMatchObject({
      branch: "main",
      head: "abc1234",
      by: "clanker-c7",
      verdict: "changes-requested",
      reviewer: "clanker-1",
      stale: true,
    });
    await review(ctx, HERE, as("clanker-1"), { handOff: handed.id, verdict: "approved" });
    expect(dataOf(await listHandOffs(ctx, HERE, as(), true))).toEqual([]);
    expect(dataOf(await listHandOffs(ctx, HERE, as(), false))[0]).toMatchObject({
      verdict: "approved",
      stale: false,
    });
    expect(await listHandOffs(ctx, "/nowhere", as(), false)).toMatchObject({ success: false });
  });
});

describe("hand-offs: what's refused", () => {
  it("names a branch when the folder has none out, and refuses an unknown hand-off", async () => {
    const repo = fakeRepo();
    const main = repo.worktrees.get("/repo");
    if (main !== undefined) {
      repo.worktrees.set("/repo", { ...main, branch: undefined });
    }
    const { ctx } = coordContext({ repo });
    expect(await handOff(ctx, "/repo", as("a"), { risk: "low" })).toMatchObject({
      error: { code: "BRANCH_NOT_FOUND" },
    });
    expect(
      dataOf(
        await handOff(ctx, "/repo", as("a"), {
          risk: "low",
          branch: "a/x",
          head: "h",
          docsOnly: true,
        }),
      ),
    ).toMatchObject({ written: true });
    expect(await review(ctx, HERE, as("b"), { verdict: "approved" })).toMatchObject({
      error: { code: "ID_NOT_FOUND", message: "name a hand-off by its id, or the start of it" },
    });
    expect(await review(ctx, HERE, as("b"), { handOff: "zzz", verdict: "approved" })).toMatchObject(
      { error: { code: "ID_NOT_FOUND" } },
    );
  });
});
