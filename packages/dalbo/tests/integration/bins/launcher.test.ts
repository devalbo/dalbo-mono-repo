import { readFile, realpath, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { durationMsSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import {
  brokenInUse,
  buildInUse,
  bytesIn,
  type Checkout,
  checkouts,
  pathWithRepo,
} from "#tests/helpers/git/checkouts.ts";
import { dalboAt, setUpWorkspace, storeOf } from "#tests/helpers/realDalbo.ts";

/** `pnpm dalbo`, `pnpm dalbo:use` and `pnpm dalbo:dev` for real (slice-045d): which dalbo each runs, in a main checkout and a worktree made by hand. */

/** Each test starts dalbo several times, more than one of them with no cache. */
const SPAWNS_MS = durationMsSchema.parse(120_000);
const OPS = { DALBO_CLANKER: "cl-ops1" };
const RV = { DALBO_CLANKER: "cl-rv1" };
const UNNAMED = { DALBO_CLANKER: "" };

/** `pnpm dalbo help` in a checkout, by whoever `env` says; and the source's own, by its path. */
const helpBy = ({ bin, folder }: Checkout, env: typeof OPS) =>
  dalboAt(bin("here"), folder, ["dalbo", "help"], env);
const helpOfSource = ({ bin, folder }: Checkout) => dalboAt(bin("dalbo"), folder, ["help"], {});
const hookBy = ({ bin, folder }: Checkout, env: typeof OPS) =>
  dalboAt(bin("here"), folder, ["pollHook"], env);
const useIn = ({ bin, folder }: Checkout, words: Parameters<typeof dalboAt>[2]) =>
  dalboAt(bin("use"), folder, words, {});

const BUILT = { code: 0, stdout: "built: help\n", stderr: "" };
const SILENT = { code: 0, stdout: "", stderr: "" };

describe("the launcher, switched off", { timeout: SPAWNS_MS, tags: ["slice:045d"] }, () => {
  it.each([
    ["an empty flag", ""],
    ["one that isn't JSON", '{"is":"every'],
    ["one that names somebody else", '{"is":"these","agents":["cl-ops1"]}\n'],
  ])("runs each folder's own source, a broken build there or not: %s", async (_what, flag) => {
    // Arrange
    const { main, tree } = await checkouts();
    await brokenInUse(main);
    await writeFile(join(main.dist, "built-for.json"), flag);

    // Act
    const ran = await Promise.all([helpBy(main, RV), helpBy(tree, RV), helpBy(tree, UNNAMED)]);
    const hook = await hookBy(tree, RV);

    // Assert
    const [mains, trees] = await Promise.all([helpOfSource(main), helpOfSource(tree)]);
    expect(ran).toStrictEqual([mains, trees, trees]);
    expect([mains.stdout, trees.stdout].join("\n")).toMatch(/main checkout's[^]*the worktree's/u);
    expect(hook).toStrictEqual(SILENT);
  });

  it("does so with no flag at all, for everyone", async () => {
    // Arrange
    const { main, tree } = await checkouts();
    await brokenInUse(main);

    // Act
    const ran = await Promise.all([helpBy(main, OPS), helpBy(tree, OPS)]);

    // Assert
    const sources = await Promise.all([helpOfSource(main), helpOfSource(tree)]);
    expect(ran).toStrictEqual(sources);
  });
});

describe("the launcher, switched on for one", { timeout: SPAWNS_MS, tags: ["slice:045d"] }, () => {
  it("runs the main checkout's build for them, in a worktree too, and the source for another", async () => {
    // Arrange
    const { main, tree } = await checkouts();
    await buildInUse(main);
    const on = await useIn(tree, ["built", "--for", "cl-ops1"]);

    // Act
    const ran = await Promise.all([helpBy(main, OPS), helpBy(tree, OPS)]);
    const [hook, other] = await Promise.all([hookBy(tree, OPS), helpBy(tree, RV)]);

    // Assert
    expect(on.stdout).toContain("on for cl-ops1;");
    expect(ran).toStrictEqual([BUILT, BUILT]);
    expect(hook.stdout).toBe("built: \n");
    expect(other.stdout).toContain("the worktree's");
  });

  it("runs the source again once it's switched off, the build's folder gone as well", async () => {
    // Arrange
    const { main, tree } = await checkouts();
    const build = await buildInUse(main);
    await useIn(main, ["built", "--for", "cl-ops1"]);

    // Act
    const off = await useIn(main, ["source"]);
    await rm(build, { recursive: true });
    const after = await helpBy(tree, OPS);

    // Assert
    expect(off.stdout).toContain("on for nobody");
    expect(after.stdout).toContain("the worktree's");
  });
});

describe(
  "the launcher, switched on for everyone",
  { timeout: SPAWNS_MS, tags: ["slice:045d"] },
  () => {
    it("needs nothing installed, since it loads nothing but Node", async () => {
      // Arrange
      const { main, tree } = await checkouts();
      await buildInUse(main);
      await useIn(main, ["built"]);
      await rm(join(tree.folder, "packages", "dalbo", "node_modules"), { recursive: true });

      // Act
      const [ran, looked] = await Promise.all([helpBy(tree, UNNAMED), useIn(tree, [])]);

      // Assert
      expect(ran).toStrictEqual(BUILT);
      expect(looked).toMatchObject({ code: 0, stderr: "" });
      expect(looked.stdout).toContain("on for everyone");
    });

    it("runs the main checkout's source where the build is gone, and says so; the hook doesn't", async () => {
      // Arrange
      const { main, tree } = await checkouts();
      const build = await buildInUse(main);
      await useIn(main, ["built"]);
      await rm(build, { recursive: true });

      // Act
      const [help, hook] = await Promise.all([helpBy(tree, RV), hookBy(tree, RV)]);

      // Assert
      expect(help.stdout).toContain("the main checkout's");
      expect(help.stderr).toContain("no build in use");
      expect(hook).toStrictEqual(SILENT);
    });
  },
);

describe("pnpm dalbo:use", { timeout: SPAWNS_MS, tags: ["slice:045d"] }, () => {
  it("isn't switched on with no build to run, and what there was stays", async () => {
    // Arrange
    const { main } = await checkouts();
    const build = await buildInUse(main);
    await useIn(main, ["built"]);
    await rm(build, { recursive: true });

    // Act
    const refused = await useIn(main, ["built", "--for", "cl-rv1"]);

    // Assert
    const flag = await readFile(join(main.dist, "built-for.json"), "utf8");
    expect(refused).toMatchObject({ code: 2, stdout: "" });
    expect(flag).toBe('{"is":"everyone"}\n');
  });
});

/** A worktree with a repo's name, and a shell that names another store, each way there is. */
const devScene = async () => {
  const { tree } = await checkouts();
  const workspace = await setUpWorkspace("parity");
  const named = storeOf(workspace);
  await writeFile(join(tree.folder, "pnpm-workspace.yaml"), "packages: []\n");
  await writeFile(join(tree.folder, "package.json"), JSON.stringify({ name: "a-repo" }));
  const path = await pathWithRepo();
  const shell = {
    ...RV,
    DALBO_AUTHOR: "cl-rv1",
    DALBO_STORE: "sqlite",
    DALBO_STORE_DIR: named,
    TEST_DALBO_STORE_DIR: named,
    PATH: path,
  };
  const dev = (...words: Parameters<typeof dalboAt>[2]) =>
    dalboAt(tree.bin("dev"), tree.folder, words, shell);
  return { tree, named, dev };
};

describe("pnpm dalbo:dev", { timeout: SPAWNS_MS, tags: ["slice:045d"] }, () => {
  it("runs its folder's source on a store of its own, and leaves the one the shell names as it was", async () => {
    // Arrange
    const { tree, named, dev } = await devScene();
    const before = await bytesIn(named);

    // Act
    const added = await dev("slice", "add", "--name", "a try");
    const slices = await dev("slices");

    // Assert
    const after = await bytesIn(named);
    // As Node names it: a Mac's temporary folder is reached through a link.
    const dist = await realpath(tree.dist);
    expect(added).toMatchObject({ code: 0 });
    expect(slices).toStrictEqual({
      code: 0,
      stdout: "slice-001  -  -  a try\n",
      stderr: `dev: this folder's source, on its own store, ${dist}/dev\n`,
    });
    expect(after).toStrictEqual(before);
  });

  it("prints on stdout what the source does", async () => {
    // Arrange
    const { tree, dev } = await devScene();

    // Act
    const help = await dev("help");

    // Assert
    const source = await helpOfSource(tree);
    expect(help.stdout).toBe(source.stdout);
  });
});
