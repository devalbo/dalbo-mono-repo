import { describe, expect, it } from "vitest";
import { path } from "../../helpers/fakeContext.ts";
import { out, scripted } from "../../helpers/git/scriptedGit.ts";

/** V35, git's side: whether dalbo's own checkout is released, on scripted git (no real git runs). */

const DALBO = path("/r/packages/dalbo");
const HEAD = "0123456789abcdef0123456789abcdef01234567";
const OTHER = "1111111111111111111111111111111111111111";
const TRACKED = "ls-files --error-unmatch package.json";
const MAIN_LINE = "rev-list --first-parent main";
const CHANGES = "status --porcelain -- .";
const released = {
  [TRACKED]: out("package.json\n"),
  "rev-parse HEAD": out(`${HEAD}\n`),
  [MAIN_LINE]: out(`${OTHER}\n${HEAD}\n`),
  [CHANGES]: out(""),
};

describe("Code.landed: whether dalbo is released (Design 4; V35)", () => {
  it("is released, its commit on main's first-parent line and nothing under its folder changed", async () => {
    const { code, seen } = scripted(released);
    expect(await code.landed(DALBO)).toEqual({ is: "landed" });
    expect(seen.map((each) => each.args.join(" "))).toEqual([
      TRACKED,
      "rev-parse HEAD",
      MAIN_LINE,
      CHANGES,
    ]);
  });

  it("is in no checkout where git doesn't track its package.json, an installed package, asking no more", async () => {
    for (const answer of [
      out("", 1, "error: pathspec"),
      out("", 128, "fatal: not a git repository"),
    ]) {
      const { code, seen } = scripted({ [TRACKED]: answer });
      expect(await code.landed(DALBO)).toEqual({ is: "not-a-checkout" });
      expect(seen).toHaveLength(1);
    }
  });

  it("isn't, by its commit: off main's first-parent line, or no main", async () => {
    const off = scripted({ ...released, [MAIN_LINE]: out(`${OTHER}\n`) });
    expect(await off.code.landed(DALBO)).toEqual({ is: "not-landed", why: "commit" });
    const none = scripted({ ...released, [MAIN_LINE]: out("", 128, "fatal: bad revision 'main'") });
    expect(await none.code.landed(DALBO)).toEqual({ is: "not-landed", why: "commit" });
  });

  it("isn't, by changes under its folder: changed, staged or a new file", async () => {
    for (const change of [
      " M src/a.ts\n",
      "M  src/a.ts\n",
      "?? src/facts/migrations/x/migration.sql\n",
    ]) {
      const { code } = scripted({ ...released, [CHANGES]: out(change) });
      expect(await code.landed(DALBO)).toEqual({ is: "not-landed", why: "changes" });
    }
  });

  it("throws when git fails, never released", async () => {
    const { code } = scripted({ ...released, "rev-parse HEAD": out("", 128, "fatal: broken") });
    await expect(code.landed(DALBO)).rejects.toThrow(/fatal: broken/u);
  });
});
