import { OWN_FOLDERS, type OwnFolder } from "#src/workspace/shipped/ownFolders.ts";
import { describe, expect, it } from "vitest";
import { path } from "#tests/helpers/fakeContext.ts";
import { out, scripted } from "#tests/helpers/git/scriptedGit.ts";

/** V35, git's side: whether dalbo's own checkout is released, on scripted git (no real git runs). */

const DALBO = path("/r/packages/dalbo");
const HEAD = "0123456789abcdef0123456789abcdef01234567";
const OTHER = "1111111111111111111111111111111111111111";
const TRACKED = "ls-files --error-unmatch package.json";
const MAIN_LINE = "rev-list --first-parent main";
const manifestOf = (folder: OwnFolder) =>
  `ls-files --error-unmatch -- :(top)${folder}/package.json`;
const changesIn = (folder: OwnFolder) => `status --porcelain -- :(top)${folder}`;
/** Every folder of dalbo's own, its package.json tracked and nothing changed in it. */
const COMMITTED = Object.fromEntries(
  OWN_FOLDERS.flatMap((folder) => [
    [manifestOf(folder), out(`${folder}/package.json\n`)],
    [changesIn(folder), out("")],
  ]),
);
const released = {
  [TRACKED]: out("package.json\n"),
  "rev-parse HEAD": out(`${HEAD}\n`),
  [MAIN_LINE]: out(`${OTHER}\n${HEAD}\n`),
  ...COMMITTED,
};

describe("Code.landed: whether dalbo is released (Design 4; V35)", () => {
  it("is released, its commit on main's first-parent line and nothing in its folders changed", async () => {
    // Arrange
    const { code, seen } = scripted(released);

    // Act, Assert
    expect(await code.landed(DALBO)).toEqual({ is: "landed" });

    // Assert
    const asked = seen.map((each) => each.args.join(" "));
    expect(asked.slice(0, 3)).toEqual([TRACKED, "rev-parse HEAD", MAIN_LINE]);
    // Each folder is asked from the repo's top: from packages/dalbo, a path not there says nothing and passes.
    expect(asked.slice(3).toSorted()).toEqual(Object.keys(COMMITTED).toSorted());
  });

  it("is in no checkout where git doesn't track its package.json, an installed package, asking no more", async () => {
    // Act, Assert
    for (const answer of [
      out("", 1, "error: pathspec"),
      out("", 128, "fatal: not a git repository"),
    ]) {
      const { code, seen } = scripted({ [TRACKED]: answer });
      expect(await code.landed(DALBO)).toEqual({ is: "not-a-checkout" });
      expect(seen).toHaveLength(1);
    }
  });
});

describe("Code.landed: not released, or git failing (Design 4; V35)", () => {
  it("isn't, by its commit: off main's first-parent line, or no main", async () => {
    // Arrange
    const off = scripted({ ...released, [MAIN_LINE]: out(`${OTHER}\n`) });

    // Act, Assert
    expect(await off.code.landed(DALBO)).toEqual({ is: "not-landed", why: "commit" });

    // Arrange
    const none = scripted({ ...released, [MAIN_LINE]: out("", 128, "fatal: bad revision 'main'") });

    // Act, Assert
    expect(await none.code.landed(DALBO)).toEqual({ is: "not-landed", why: "commit" });
  });

  it("throws when git fails, never released", async () => {
    // Arrange
    const { code } = scripted({ ...released, "rev-parse HEAD": out("", 128, "fatal: broken") });

    // Act, Assert
    await expect(code.landed(DALBO)).rejects.toThrow(/fatal: broken/u);
  });
});

describe("Code.landed, in each of dalbo's own folders (slice-031b, case 11)", () => {
  it.each(OWN_FOLDERS)("isn't, by changes in %s: changed, staged or a new file", async (folder) => {
    // Act, Assert
    for (const change of [
      " M src/a.ts\n",
      "M  src/a.ts\n",
      "?? src/facts/migrations/x/migration.sql\n",
    ]) {
      const { code } = scripted({ ...released, [changesIn(folder)]: out(change) });
      expect(await code.landed(DALBO)).toEqual({ is: "not-landed", why: "changes", folder });
    }
  });
});

describe("Code.landed, a folder with no package.json, or more than one changed (slice-031b, case 11)", () => {
  it.each(OWN_FOLDERS)("isn't where git tracks no package.json in %s", async (folder) => {
    // Arrange
    const gone = out("", 1, "error: pathspec");
    const { code } = scripted({ ...released, [manifestOf(folder)]: gone });

    // Act, Assert
    expect(await code.landed(DALBO)).toEqual({ is: "not-landed", why: "changes", folder });
  });

  it("names the first folder, when more than one has changes", async () => {
    // Arrange
    const changed = Object.fromEntries(
      OWN_FOLDERS.map((folder) => [changesIn(folder), out("?? a\n")]),
    );
    const { code } = scripted({ ...released, ...changed });

    // Act, Assert
    expect(await code.landed(DALBO)).toEqual({
      is: "not-landed",
      why: "changes",
      folder: OWN_FOLDERS[0],
    });
  });
});
