import { describe, expect, it } from "vitest";
import { runCli } from "../../../src/cli/main.ts";
import { inStore } from "../../../src/commands/facts.ts";
import {
  handOff,
  listHandOffs,
  showHandOff,
  viewHandOffs,
} from "../../../src/commands/handOffs.ts";
import type { Fact } from "../../../src/facts/schema.ts";
import { factId } from "../../../src/facts/store.ts";
import { as, coordContext, dataOf, HERE } from "../../helpers/coord.ts";
import { COORD_FACTS, MERGE_FACTS } from "../../helpers/coordFacts.ts";
import { runEndedFact, runStartedFact } from "../../helpers/factStoreContract.ts";
import type { FakeOptions } from "../../helpers/fakeContext.ts";
import { moonProjects } from "../../helpers/moon.ts";

const C7 = as("clanker-c7");

/** A fake whose store already holds `facts`. */
const holding = async (facts: readonly Fact[], options: FakeOptions = {}) => {
  const fake = coordContext(options);
  await inStore(fake.ctx, HERE, { kind: "sqlite", author: "x" }, (store) => store.write(facts));
  return fake;
};

describe("dalbo handoff: its check", () => {
  const run = runStartedFact({ commit: "f1" });

  it("refuses a head with no passing run at it, and names the run that passed", async () => {
    const failedRun = runStartedFact({ commit: "f1", pid: 9 });
    const { ctx } = await holding([
      failedRun,
      runEndedFact({ run: factId(failedRun), outcome: "failed" }),
      { ...runStartedFact({ commit: "f1", pid: 8 }), repo: "another-repo" },
    ]);
    const given = { risk: "low", branch: "feature", head: "feature" };
    expect(await handOff(ctx, HERE, C7, given)).toMatchObject({
      error: {
        code: "NOT_CHECKED",
        message:
          "handoff: no passing run at f1; run pnpm check on that commit (committed), or hand off --docs-only",
      },
    });
    await inStore(ctx, HERE, { kind: "sqlite", author: "x" }, (store) =>
      store.write([run, runEndedFact({ run: factId(run) })]),
    );
    dataOf(await handOff(ctx, HERE, C7, given));
    const [view] = dataOf(await listHandOffs(ctx, HERE, as(), false));
    expect(view).toMatchObject({ head: "f1", check: factId(run), state: "handed-off" });
  });

  it("keeps the user's words, the tests searched and the merge note; docs-only needs no run", async () => {
    const { ctx } = coordContext();
    const given = {
      risk: "low",
      branch: "feature",
      docsOnly: true,
      words: 'the user: "go"',
      tests: "searched",
      mergeNote: "after 282",
    };
    dataOf(await handOff(ctx, HERE, C7, given));
    expect(dataOf(await listHandOffs(ctx, HERE, as(), false))[0]).toMatchObject({
      head: "abc1234",
      check: "docs-only",
      words: 'the user: "go"',
      tests: "searched",
      mergeNote: "after 282",
    });
  });
});

const stored = <T extends object>(fact: T, id: string) => ({ ...fact, id, author: "clanker-c7" });

/** The first hand-off's state, from these facts. */
const stateOf = (facts: Parameters<typeof viewHandOffs>[0]) => viewHandOffs(facts)[0]?.state;

describe("a hand-off's state, inferred", () => {
  const sent = stored({ ...COORD_FACTS.handOff, branch: "b", head: "abc1234" }, "h1");
  const verdict = (kind: "approved" | "changes-requested" | "rejected") =>
    stored({ ...COORD_FACTS.verdict, handOff: "h1", verdict: kind }, `v-${kind}`);
  const attempt = stored({ ...MERGE_FACTS.mergeAttempt, tips: "b@abc1234ff other@1" }, "a1");

  it("is handed off, then reviewed, then in a candidate, then landed", () => {
    expect(stateOf({ handOff: [sent], verdict: [] })).toBe("handed-off");
    expect(stateOf({ handOff: [sent], verdict: [verdict("approved")] })).toBe("approved");
    expect(stateOf({ handOff: [sent], verdict: [verdict("rejected")] })).toBe("rejected");
    const candidate = { handOff: [sent], verdict: [verdict("approved")], mergeAttempt: [attempt] };
    expect(stateOf(candidate)).toBe("in-candidate");
    const refused = stored(
      { ...MERGE_FACTS.mergeLanded, attempt: "a1", outcome: "refused" as const },
      "l0",
    );
    expect(stateOf({ ...candidate, mergeLanded: [refused] })).toBe("in-candidate");
    const landed = stored({ ...MERGE_FACTS.mergeLanded, attempt: "a1" }, "l1");
    expect(stateOf({ ...candidate, mergeLanded: [landed] })).toBe("landed");
    const orphan = stored({ ...MERGE_FACTS.mergeLanded, attempt: null }, "l2");
    expect(stateOf({ ...candidate, mergeLanded: [orphan] })).toBe("in-candidate");
  });

  it("is superseded by a newer hand-off on its branch, and not by one on another", () => {
    const newer = stored(
      { ...COORD_FACTS.handOff, branch: "b", head: "def", at: "2026-12-03T11:00:00.000Z" },
      "h2",
    );
    const elsewhere = stored(
      { ...COORD_FACTS.handOff, branch: "c", at: "2026-12-03T12:00:00.000Z" },
      "h3",
    );
    const views = viewHandOffs({ handOff: [sent, newer, elsewhere], verdict: [] });
    expect(views.map((view) => [view.id, view.state])).toEqual([
      ["h3", "handed-off"],
      ["h2", "handed-off"],
      ["h1", "superseded"],
    ]);
    const noTips = stored({ ...MERGE_FACTS.mergeAttempt, tips: null }, "a2");
    expect(stateOf({ handOff: [sent], verdict: [], mergeAttempt: [noTips] })).toBe("handed-off");
  });
});

/** A workspace with moon's project list, and a diff for `feature` (f1) against main. */
const options: FakeOptions = {
  script: moonProjects({ dalbo: "/repo/packages/dalbo" }),
  git: {
    diffs: new Map([
      [
        "main...f1",
        [
          { path: "packages/dalbo/src/a.ts", added: 10, removed: 2 },
          { path: "README.md", added: 1, removed: 0 },
          { path: "logo.png", added: null, removed: null },
        ],
      ],
    ]),
  },
};
const area = { ...COORD_FACTS.area, area: "dalbo", projects: "dalbo", paths: null };

describe("dalbo handoff show", () => {
  it("gives the diff against main, the areas it changes, and whether its branch stayed put", async () => {
    const fake = await holding([area], options);
    const sent = dataOf(
      await handOff(fake.ctx, HERE, C7, {
        risk: "low",
        branch: "feature",
        head: "feature",
        docsOnly: true,
      }),
    );
    const detail = dataOf(await showHandOff(fake.ctx, HERE, as(), sent.id));
    expect(detail).toMatchObject({ head: "f1", areas: ["(no area)", "dalbo"], movedTo: null });
    expect(detail.files).toHaveLength(3);
    fake.repo.refs.set("feature", "f2");
    expect(dataOf(await showHandOff(fake.ctx, HERE, as(), sent.id)).movedTo).toBe("f2");
    fake.repo.refs.delete("feature");
    expect(dataOf(await showHandOff(fake.ctx, HERE, as(), sent.id)).movedTo).toBeNull();
    expect(await showHandOff(fake.ctx, HERE, as(), "nope")).toMatchObject({
      error: { code: "ID_NOT_FOUND" },
    });
    expect(await showHandOff(fake.ctx, "/nowhere", as(), sent.id)).toMatchObject({
      success: false,
    });
  });
});

describe("dalbo handoff show, printed", () => {
  it("is printed a field a line", async () => {
    const fake = await holding([area], options);
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    await run([
      "handoff",
      "--risk",
      "low",
      "--branch",
      "feature",
      "--head",
      "feature",
      "--docs-only",
      "--author",
      "clanker-c7",
    ]);
    const id = fake.printed.at(-1)?.split(" ").at(-1) ?? "";
    expect(await run(["handoff", "show", id])).toBe(0);
    expect(fake.printed.at(-1)).toContain("check: docs-only");
    expect(fake.printed.at(-1)).toContain("changes: 3 files, +11 -2; areas: (no area), dalbo");
    expect(fake.printed.at(-1)).toContain("its branch is still at the head handed off");
    expect(fake.printed.at(-1)).toContain("what: -");
    fake.repo.refs.set("feature", "f2");
    await run(["handoff", "show", id]);
    expect(fake.printed.at(-1)).toContain("its branch moved to f2 since: the head didn't stay put");
  });
});
