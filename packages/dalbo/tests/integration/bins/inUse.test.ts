import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { durationMsSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { buildHere } from "#tests/helpers/git/builtDalbo.ts";
import {
  binOf,
  type Broken,
  copied,
  inIt,
  listIn,
  twoAfter,
} from "#tests/helpers/git/builtHere.ts";
import { noGit } from "#tests/helpers/git/noGit.ts";
import { AS } from "#tests/helpers/jsonStoreHeld.ts";
import { dalboAt, freshWorkspace } from "#tests/helpers/realDalbo.ts";

/** `pnpm dalbo:build` with no folder named (slice-045d, Designs 1, 2 and 7): built for real, with its own libraries, tried, and put in use or not. `dist/` is a folder of the test's. */

/** Each builds dalbo, and starts what's built seven times. */
const SPAWNS_MS = durationMsSchema.parse(120_000);

describe("a build put in use", { timeout: SPAWNS_MS, tags: ["slice:045d"] }, () => {
  it("is in a folder of its own, the old one's parts gone and nothing else touched", async () => {
    // Arrange
    const { dist, name, said } = await copied();

    // Act
    const there = await inIt(dist);

    // Assert
    const list = await listIn(dist);
    expect(there).toStrictEqual([name, "in-use.json", "mine.txt"]);
    expect(list).toStrictEqual({ builds: [name], left: [] });
    expect(said).toMatch(new RegExp(`\nin use: .*/${name}\n$`, "u"));
  });

  it("runs where it's written, by its own libraries, with nothing linked by hand", async () => {
    // Arrange
    const { dist, name } = await copied();
    const workspace = await freshWorkspace();
    const git = await noGit();
    const env = { ...AS, ...git.on };

    // Act
    const made = await dalboAt(binOf(dist, name), workspace, ["init", "--store", "sqlite"], env);
    const slices = await dalboAt(binOf(dist, name), workspace, ["slices"], env);

    // Assert
    expect(made).toMatchObject({ code: 0 });
    expect(slices).toStrictEqual({ code: 0, stdout: "dalbo: no slices\n", stderr: "" });
  });

  it("takes the place of one made at its commit, whose folder stays for a command still in it", async () => {
    // Arrange
    const { dist, name } = await copied();

    // Act
    const ran = await buildHere(dist, [], null);

    // Assert
    const { builds, left } = await listIn(dist);
    const there = await inIt(dist);
    expect(ran).toMatchObject({ code: 0 });
    expect(builds).toHaveLength(1);
    expect(left).toMatchObject([{ name }]);
    expect(there).toStrictEqual([name, ...builds, "in-use.json", "mine.txt"].toSorted());
  });
});

describe("a build that isn't used", { timeout: SPAWNS_MS, tags: ["slice:045d"] }, () => {
  it.each([
    [
      "pnpm couldn't give it its libraries",
      shownWords("#!/bin/sh\necho no tarball\nexit 1\n"),
      /libraries couldn't be put in\n {2}no tarball/u,
    ],
    [
      "it can't find one as it runs",
      shownWords('#!/bin/sh\nfor last; do :; done\nmkdir -p "$last/node_modules"\n'),
      /it doesn't run: dalbo --version ended 1/u,
    ],
  ])("leaves the one in use, and nothing of its own: %s", async (_what, pnpm, why) => {
    // Arrange
    const { dist } = await copied();
    const before = await inIt(dist);

    // Act
    const { code, stderr } = await buildHere(dist, [], pnpm);

    // Assert
    const after = await inIt(dist);
    expect(code).toBe(1);
    expect(stderr).toMatch(why);
    expect(stderr).toContain("the one in use goes on");
    expect(after).toStrictEqual(before);
  });
});

describe("pnpm dalbo:build --back", { timeout: SPAWNS_MS, tags: ["slice:045d"] }, () => {
  it.each<Broken>(["its libraries gone", "its build.json cut short"])(
    "passes over one with %s, to the one before, and removes nothing",
    async (how) => {
      // Arrange
      const first = await copied();
      const { dist, name } = first;
      const { broken, last } = await twoAfter(first, how);

      // Act
      const { stdout } = await buildHere(dist, ["--back"], null);

      // Assert
      const { builds, left } = await listIn(dist);
      const there = await inIt(dist);
      expect(stdout).toContain(`in use: ${join(dist, name)}`);
      expect(builds).toStrictEqual([name]);
      expect(left).toMatchObject([{ name: broken }, { name: last }]);
      expect(there).toStrictEqual([name, broken, last, "in-use.json", "mine.txt"]);
    },
  );

  it("changes nothing where there's none before", async () => {
    // Arrange
    const { dist } = await copied();
    const before = await listIn(dist);

    // Act
    const { code, stderr } = await buildHere(dist, ["--back"], null);

    // Assert
    expect(code).toBe(1);
    expect(stderr).toContain("there's none before the one in use");
    const after = await listIn(dist);
    expect(after).toStrictEqual(before);
  });
});
