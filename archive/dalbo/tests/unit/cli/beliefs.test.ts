import { describe, expect, it } from "vitest";
import { BELIEF_USAGE } from "../../../src/cli/beliefs.ts";
import { runCli } from "../../../src/cli/main.ts";
import { coordContext, HERE } from "../../helpers/coord.ts";

const ONE = ["--author", "clanker-1"];

describe("dalbo belief and beliefs", () => {
  it("sets, lists as Markdown or JSON, and drops beliefs", async () => {
    const fake = coordContext();
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    const last = () => fake.printed.at(-1) ?? "";
    expect(await run(["beliefs"])).toBe(0);
    expect(last()).toBe("no beliefs recorded");
    const profile = ["profile", "set", "--purpose", "keeps the board", "--area", "packages/dalbo"];
    expect(await run([...profile, ...ONE])).toBe(0);
    expect(last()).toMatch(/^dalbo: profile set \S{8}$/u);
    const set = ["belief", "set", "dev-server", "--statement", "up", "--confidence", "verified"];
    const observed = ["--checked", "curl", "--seen", "pid 9", "--depends", "slot:run"];
    expect(await run([...set, "--section", "Now", ...ONE])).toBe(2);
    expect(await run([...set, "--section", "Now", ...observed, ...ONE])).toBe(0);
    expect(last()).toMatch(/^dalbo: belief set \S{8}$/u);
    await run(["belief", "set", "deps", "--statement", "in", "--confidence", "assumed", ...ONE]);
    expect(await run(["beliefs"])).toBe(0);
    expect(last()).toBe(
      [
        "# clanker-1",
        "keeps the board · areas: packages/dalbo",
        "",
        "## Now",
        "- up *(verified, 2026-12-03T10:00:01.000Z)* `dev-server`",
        "    checked: curl; seen: pid 9",
        "    rests on: slot:run",
        "    since: 2s",
        "",
        "## Other",
        "- in *(assumed, 2026-12-03T10:00:02.000Z)* `deps`",
        "    checked: not said",
        "    rests on: nothing named",
        "    since: 2s",
      ].join("\n"),
    );
    expect(await run(["belief", "refresh", "deps", "--depends", "belief:dev-server", ...ONE])).toBe(
      0,
    );
    expect(last()).toMatch(/^dalbo: belief refreshed/u);
    expect(await run(["belief", "refresh", "deps", ...ONE])).toBe(0);
    await run(["beliefs", "--json"]);
    expect(JSON.parse(last())).toHaveLength(2);
    expect(await run(["belief", "drop", "deps", ...ONE])).toBe(0);
    expect(last()).toMatch(/^dalbo: belief dropped/u);
  });
});

describe("dalbo belief: what's refused", () => {
  it("refuses a belief with no confidence or author, an unknown store, and an unknown action", async () => {
    const fake = coordContext();
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    expect(await run(["belief", "set", "x", "--statement", "s", ...ONE])).toBe(2);
    expect(await run(["belief", "drop", "x"])).toBe(2);
    expect(await run(["beliefs", "--store", "nowhere"])).toBe(2);
    expect(await run(["belief", "forget"])).toBe(2);
    expect(fake.printed.at(-1)).toBe(BELIEF_USAGE);
  });
});

describe("dalbo renew", () => {
  it("renews your lease, or says why not", async () => {
    const fake = coordContext();
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    await run(["claim", "deploy", ...ONE]);
    expect(await run(["renew", "deploy", "--for", "30", ...ONE])).toBe(0);
    expect(fake.printed.at(-1)).toMatch(
      /^dalbo: renewed \S{8} until 2026-12-03T10:3\d:\d\d\.000Z$/u,
    );
    expect(await run(["renew", "run", ...ONE])).toBe(2);
  });
});
