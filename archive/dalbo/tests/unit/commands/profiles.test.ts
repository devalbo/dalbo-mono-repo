import { describe, expect, it } from "vitest";
import { runCli } from "../../../src/cli/main.ts";
import { setBelief } from "../../../src/commands/beliefs.ts";
import { listProfiles, setProfile } from "../../../src/commands/profiles.ts";
import { setRole } from "../../../src/commands/team.ts";
import { as, coordContext, dataOf, HERE } from "../../helpers/coord.ts";

const D1 = as("clanker-d1");

describe("clanker profiles", () => {
  it("keeps each clanker's latest profile, with the roles it holds now", async () => {
    const { ctx } = coordContext();
    dataOf(await setProfile(ctx, HERE, D1, { purpose: "first", areas: [] }));
    const areas = ["packages/dalbo", "docs/"];
    dataOf(await setProfile(ctx, HERE, D1, { purpose: "builds dalbo", areas }));
    dataOf(await setProfile(ctx, HERE, as("clanker-c7"), { purpose: "games", areas: [] }));
    dataOf(
      await setRole(ctx, HERE, as("ajb"), {
        action: "grant",
        agent: "clanker-d1",
        role: "builder",
      }),
    );
    expect(dataOf(await listProfiles(ctx, HERE, as()))).toMatchObject([
      { agent: "clanker-c7", purpose: "games", areas: [], roles: [] },
      { agent: "clanker-d1", purpose: "builds dalbo", areas, roles: ["builder"] },
    ]);
    expect(dataOf(await listProfiles(ctx, HERE, as(), "clanker-c7"))).toHaveLength(1);
    expect(await listProfiles(ctx, "/nowhere", as())).toMatchObject({ success: false });
  });

  it("refuses a profile with no purpose or a bad area, and a belief from a clanker with none", async () => {
    const { ctx } = coordContext();
    expect(await setProfile(ctx, HERE, D1, { areas: [] })).toMatchObject({
      error: { code: "FACT_INVALID" },
    });
    expect(await setProfile(ctx, HERE, D1, { purpose: "p", areas: ["two words"] })).toMatchObject({
      error: { code: "FACT_INVALID" },
    });
    expect(
      await setBelief(ctx, HERE, D1, { key: "k", statement: "s", confidence: "assumed" }),
    ).toMatchObject({
      error: {
        code: "PROFILE_REQUIRED",
        message:
          'clanker-d1 has no profile in this repo: suggest one first (dalbo profile set --purpose "…" --area …)',
      },
    });
  });
});

describe("dalbo profile and profiles", () => {
  it("sets yours, and prints each clanker's, or as JSON", async () => {
    const fake = coordContext();
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    const last = () => fake.printed.at(-1) ?? "";
    expect(await run(["profiles"])).toBe(0);
    expect(last()).toBe(
      'no profiles yet: a clanker suggests its own (dalbo profile set --purpose "…" --area …)',
    );
    const set = ["profile", "set", "--purpose", "builds dalbo", "--area", "packages/dalbo"];
    expect(await run([...set, "--author", "clanker-d1"])).toBe(0);
    expect(await run(["profiles"])).toBe(0);
    expect(last()).toBe("# clanker-d1\nbuilds dalbo · areas: packages/dalbo");
    await run(["profile", "set", "--purpose", "games", "--author", "clanker-c7"]);
    expect(await run(["profiles"])).toBe(0);
    expect(last()).toBe(
      "# clanker-c7\ngames\n\n# clanker-d1\nbuilds dalbo · areas: packages/dalbo",
    );
    expect(await run(["profiles", "--json", "--agent", "clanker-d1"])).toBe(0);
    expect(JSON.parse(last())).toMatchObject([{ agent: "clanker-d1", purpose: "builds dalbo" }]);
  });
});
