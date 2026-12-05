import { describe, expect, it } from "vitest";
import {
  dropBelief,
  listBeliefs,
  refreshBelief,
  setBelief,
  viewBeliefs,
} from "../../../src/commands/beliefs.ts";
import { inStore } from "../../../src/commands/facts.ts";
import type { Stored } from "../../../src/facts/schema.ts";
import { as, clankersContext, dataOf, HERE } from "../../helpers/coord.ts";
import { REPO } from "../../helpers/coordFacts.ts";

const ME = as("clanker-1");
const CHECKED = "curl -sI localhost:4321 → 200";

describe("belief set and drop", () => {
  it("holds the latest statement per key, in this repo, with its observation; drops on request", async () => {
    const { ctx } = await clankersContext();
    dataOf(
      await setBelief(ctx, HERE, ME, {
        key: "dev-server",
        statement: "down",
        confidence: "assumed",
      }),
    );
    const up = { statement: "up on :4321", confidence: "verified", section: "Running" };
    dataOf(
      await setBelief(ctx, HERE, ME, { key: "dev-server", ...up, checked: CHECKED, seen: "pid 9" }),
    );
    dataOf(
      await setBelief(ctx, HERE, ME, {
        key: "deps",
        statement: "installed",
        confidence: "reported",
      }),
    );
    dataOf(
      await setBelief(ctx, HERE, ME, { key: "old", statement: "gone soon", confidence: "assumed" }),
    );
    dataOf(await dropBelief(ctx, HERE, ME, "old"));
    expect(dataOf(await listBeliefs(ctx, HERE, as()))).toEqual([
      expect.objectContaining({
        repo: REPO,
        key: "dev-server",
        section: "Running",
        statement: "up on :4321",
        checked: CHECKED,
        seen: "pid 9",
        depends: [],
        author: "clanker-1",
      }),
      expect.objectContaining({
        key: "deps",
        section: null,
        confidence: "reported",
        checked: null,
      }),
    ]);
  });
});

describe("belief drop", () => {
  it("keeps a dropped belief's section, so its neighbours see it go", async () => {
    const { ctx } = await clankersContext();
    const now = { key: "a", statement: "s", confidence: "assumed", section: "Now" };
    dataOf(await setBelief(ctx, HERE, ME, now));
    dataOf(await dropBelief(ctx, HERE, ME, "a"));
    dataOf(await dropBelief(ctx, HERE, ME, "never-held"));
    const drops = await inStore(ctx, HERE, { kind: "sqlite", author: "r" }, async (store) =>
      (await store.list("belief")).filter((belief) => belief.statement === null),
    );
    expect(
      drops
        .map((drop) => [drop.key, drop.section])
        .toSorted((a, b) => String(a[0]).localeCompare(String(b[0]))),
    ).toEqual([
      ["a", "Now"],
      ["never-held", null],
    ]);
  });
});

describe("belief set: what's refused", () => {
  it("needs a statement, how sure you are, how a verified one was checked, a key, and an author", async () => {
    const { ctx } = await clankersContext();
    expect(await setBelief(ctx, HERE, ME, { key: "k", statement: "s" })).toMatchObject({
      error: { code: "BELIEF_INVALID" },
    });
    for (const confidence of ["verified", "verified-negative"]) {
      expect(
        await setBelief(ctx, HERE, ME, { key: "k", statement: "s", confidence }),
      ).toMatchObject({
        error: {
          code: "BELIEF_INVALID",
          message: "a verified belief says how it was checked: give --checked",
        },
      });
    }
    expect(
      await setBelief(ctx, HERE, ME, { key: "k", statement: "s", confidence: "stale" }),
    ).toMatchObject({
      error: { code: "FACT_INVALID" },
    });
    expect(await dropBelief(ctx, HERE, ME, "")).toMatchObject({ error: { code: "FACT_INVALID" } });
    expect(await dropBelief(ctx, HERE, as(), "k")).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
    expect(await listBeliefs(ctx, "/nowhere", as())).toMatchObject({
      error: { code: "ROOT_NOT_FOUND" },
    });
  });
});

describe("belief set: what it rests on", () => {
  it("pins a branch to its head and a file to its last commit, and keeps slots and beliefs as named", async () => {
    const lastCommits = new Map([["pnpm-lock.yaml", "c0ffee00c0ffee00"]]);
    const { ctx } = await clankersContext({ git: { lastCommits } });
    const depends = ["branch:feature", "path:pnpm-lock.yaml", "slot:port:4321", "belief:deps"];
    dataOf(
      await setBelief(ctx, HERE, ME, { key: "k", statement: "s", confidence: "assumed", depends }),
    );
    expect(dataOf(await listBeliefs(ctx, HERE, as()))[0]?.depends).toEqual([
      "branch:feature@f1",
      "path:pnpm-lock.yaml@c0ffee00c0ff",
      "slot:port:4321",
      "belief:deps",
    ]);
  });

  it("refuses what isn't a dependency, and a branch or file git doesn't know", async () => {
    const { ctx } = await clankersContext();
    const set = (depends: readonly string[]) =>
      setBelief(ctx, HERE, ME, { key: "k", statement: "s", confidence: "assumed", depends });
    expect(await set(["port:4321"])).toMatchObject({
      error: {
        code: "BELIEF_INVALID",
        message:
          "--depends port:4321: name a branch:<name>, path:<file>, slot:<resource> or belief:<key>",
      },
    });
    expect(await set(["branch:nope"])).toMatchObject({
      error: { message: "--depends branch:nope: git knows no branch by that name" },
    });
    expect(await set(["path:never.txt"])).toMatchObject({
      error: { message: "--depends path:never.txt: git knows no path by that name" },
    });
  });
});

const belief = (repo: string, key: string, at: string): Stored<"belief"> => ({
  id: `${repo}:${key}@${at}`,
  author: null,
  repo,
  key,
  section: null,
  statement: key,
  confidence: "assumed",
  checked: null,
  seen: null,
  depends: null,
  at,
});

describe("viewBeliefs", () => {
  const AT = "2026-12-03T10:00:00.000Z";

  it("keeps the same key in two repos apart, ordered by repo", () => {
    const views = viewBeliefs([belief("b", "k", AT), belief("a", "k", AT)]);
    expect(views.map((view) => view.repo)).toEqual(["a", "b"]);
  });

  it("orders beliefs with no section by key, after those with one", () => {
    const views = viewBeliefs([
      belief("a", "z", AT),
      belief("a", "y", AT),
      { ...belief("a", "x", AT), section: "Now" },
    ]);
    expect(views.map((view) => view.key)).toEqual(["x", "y", "z"]);
  });
});

describe("belief refresh: observed again, now", () => {
  it("keeps the words and section; replaces what's given; pins branches where they are now", async () => {
    const fake = await clankersContext();
    const { ctx } = fake;
    const given = { key: "k", statement: "s", confidence: "verified", section: "Now" };
    const first = {
      ...given,
      checked: "looked",
      seen: "v1",
      depends: ["branch:feature", "slot:run"],
    };
    dataOf(await setBelief(ctx, HERE, ME, first));
    fake.repo.refs.set("feature", "f2");
    dataOf(await refreshBelief(ctx, HERE, ME, { key: "k", seen: "v2" }));
    expect(dataOf(await listBeliefs(ctx, HERE, as()))[0]).toMatchObject({
      statement: "s",
      section: "Now",
      confidence: "verified",
      checked: "looked",
      seen: "v2",
      depends: ["branch:feature@f2", "slot:run"],
    });
    const next = { key: "k", confidence: "assumed", checked: "asked", depends: ["belief:other"] };
    dataOf(await refreshBelief(ctx, HERE, ME, next));
    expect(dataOf(await listBeliefs(ctx, HERE, as()))[0]).toMatchObject({
      confidence: "assumed",
      checked: "asked",
      seen: "v2",
      depends: ["belief:other"],
    });
  });
});

describe("belief refresh: what's refused", () => {
  it("refuses a key not held or dropped, verifying with no check, and a bad dependency", async () => {
    const { ctx } = await clankersContext();
    expect(await refreshBelief(ctx, HERE, ME, { key: "none" })).toMatchObject({
      error: {
        code: "BELIEF_NOT_HELD",
        message: "belief refresh: you hold no belief none (each clanker refreshes its own)",
      },
    });
    dataOf(await setBelief(ctx, HERE, ME, { key: "k", statement: "s", confidence: "assumed" }));
    expect(await refreshBelief(ctx, HERE, ME, { key: "k", confidence: "verified" })).toMatchObject({
      error: { code: "BELIEF_INVALID" },
    });
    expect(await refreshBelief(ctx, HERE, ME, { key: "k", depends: ["x"] })).toMatchObject({
      error: { code: "BELIEF_INVALID" },
    });
    dataOf(await dropBelief(ctx, HERE, ME, "k"));
    expect(await refreshBelief(ctx, HERE, ME, { key: "k" })).toMatchObject({
      error: { code: "BELIEF_NOT_HELD" },
    });
  });
});

describe("beliefs are each clanker's own", () => {
  it("holds the same key for two clankers, and refreshes or drops only your own", async () => {
    const { ctx } = await clankersContext();
    const C7 = as("clanker-c7");
    dataOf(
      await setBelief(ctx, HERE, ME, { key: "focus", statement: "dalbo", confidence: "reported" }),
    );
    dataOf(
      await setBelief(ctx, HERE, C7, { key: "focus", statement: "games", confidence: "reported" }),
    );
    const held = async () =>
      dataOf(await listBeliefs(ctx, HERE, as())).map((each) => [each.author, each.statement]);
    expect(await held()).toEqual([
      ["clanker-1", "dalbo"],
      ["clanker-c7", "games"],
    ]);
    expect(await refreshBelief(ctx, HERE, as("clanker-9"), { key: "focus" })).toMatchObject({
      error: { code: "PROFILE_REQUIRED" },
    });

    dataOf(await dropBelief(ctx, HERE, C7, "focus"));
    expect(await held()).toEqual([["clanker-1", "dalbo"]]);
    expect(await refreshBelief(ctx, HERE, C7, { key: "focus" })).toMatchObject({
      error: { code: "BELIEF_NOT_HELD" },
    });
    const mine = dataOf(await listBeliefs(ctx, HERE, as(), "clanker-c7"));
    expect(mine).toEqual([]);
    expect(dataOf(await listBeliefs(ctx, HERE, as(), "clanker-1"))).toHaveLength(1);
  });
});
