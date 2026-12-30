import { cp, mkdir, readdir, readFile, rename, rm, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { type FilePath, filePathSchema, JSONL_FS } from "dalbo-facts";
import { beforeAll, describe, expect, it } from "vitest";
import { toolInputSchema } from "#src/adapters/ports.ts";
import {
  buildIn,
  buildInto,
  COMMIT,
  outsideLibraries,
  PACKAGE,
} from "#tests/helpers/git/builtDalbo.ts";
import { noGit } from "#tests/helpers/git/noGit.ts";
import { AS, type initJson, passed, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { dalboAt, dalboFed, freshWorkspace, relayForTests } from "#tests/helpers/realDalbo.ts";

/**
 * dalbo built for real, by `bin/build.ts`, put in a folder outside the repo, and run there (slice-045b): each test takes a copy of
 * the one build.
 */

/** Each test starts a built dalbo several times. */
const SPAWNS_MS = 120_000;
const viaRelay = relayForTests();

/** The one build. */
const DIST = filePathSchema.parse(join(tempFolder("dalbo-built-"), "dist"));

beforeAll(async () => {
  const into = await buildInto(DIST, "committed");
  passed(into);
}, SPAWNS_MS);

/** The build as another repo would have it: `node_modules/dalbo/dist`, its libraries beside it. */
const installed = async () => {
  const modules = join(tempFolder("dalbo-installed-"), "node_modules");
  const dist = filePathSchema.parse(join(modules, "dalbo", "dist"));
  await cp(DIST, dist, { recursive: true });
  // As an install has it: it's how a build knows its package, whose cache is kept beside `dist/`.
  await cp(join(PACKAGE, "package.json"), join(modules, "dalbo", "package.json"));
  const libraries = await outsideLibraries();
  for (const name of libraries) {
    await mkdir(join(modules, name, ".."), { recursive: true });
    await symlink(join(PACKAGE, "node_modules", name), join(modules, name));
  }
  const bin = (name: "dalbo" | "pollHook") =>
    filePathSchema.parse(join(dist, "app", "bin", `${name}.mjs`));
  return { dist, dalbo: bin("dalbo"), pollHook: bin("pollHook") };
};

const filesIn = async (folder: FilePath) => {
  const names = await readdir(folder, { recursive: true });
  return names.toSorted();
};

const onlyFilesIn = async (folder: FilePath) => {
  const names = await readdir(folder, { recursive: true, withFileTypes: true });
  return names.filter((entry) => entry.isFile());
};

describe("a build", { timeout: SPAWNS_MS, tags: ["slice:045b"] }, () => {
  it("holds the same, built again in another folder, and says so", async () => {
    // Arrange
    const again = filePathSchema.parse(join(tempFolder("dalbo-built-"), "elsewhere"));

    // Act
    const into = await buildInto(again, "committed");
    const { stdout } = passed(into);

    // Assert
    const one = await buildIn(DIST);
    const two = await buildIn(again);
    expect(two).toStrictEqual({ ...one, builtAt: two.builtAt });
    expect(one).toMatchObject({ commit: COMMIT, from: "landed" });
    const files = await filesIn(again);
    const first = await filesIn(DIST);
    expect(files).toStrictEqual(first);
    const only = await onlyFilesIn(DIST);
    expect(one.files, "every file but build.json is hashed").toBe(only.length - 1);
    expect(stdout).toContain(`from ${COMMIT}, which landed on main; content ${one.content}`);
  });

  it("isn't of what landed with the lockfile changed, though dalbo's own folders aren't", async () => {
    // Arrange
    const folder = filePathSchema.parse(join(tempFolder("dalbo-built-"), "dist"));

    // Act
    const into = await buildInto(folder, "changed");
    passed(into);

    // Assert
    await expect(buildIn(folder)).resolves.toMatchObject({ commit: COMMIT, from: "uncommitted" });
  });

  it("is never made in a folder that holds something, which is left as it was", async () => {
    // Arrange
    const folder = filePathSchema.parse(tempFolder("dalbo-kept-"));
    await writeFile(join(folder, "mine.txt"), "mine");

    // Act
    const { code, stderr } = await buildInto(folder, "committed");

    // Assert
    expect(code).toBe(1);
    expect(stderr).toContain("isn't empty");
    await expect(readdir(folder)).resolves.toStrictEqual(["mine.txt"]);
  });
});

describe(
  "a build, installed outside the repo",
  { timeout: SPAWNS_MS, tags: ["slice:045b"] },
  () => {
    it.for<Parameters<typeof initJson>[1] | "sqlite" | "evolu" | "parity">([
      "sqlite",
      "evolu",
      JSONL_FS,
      "parity",
      "trio",
    ])(
      "sets up a store, writes and reads it, and changes nothing of its own: %s",
      async (store) => {
        // Arrange
        const { dist, dalbo } = await installed();
        const workspace = await freshWorkspace();
        const git = await noGit();
        const before = await filesIn(dist);
        const env = { ...AS, ...git.on };
        const root = store === JSONL_FS || store === "trio" ? ["--root", rootOf(workspace)] : [];

        // Act
        const ran = await dalboAt(dalbo, workspace, ["init", "--store", store, ...root], env);
        passed(ran);
        const add = ["slice", "add", "--name", "one", ...viaRelay()];
        const added = await dalboAt(dalbo, workspace, add, env);
        passed(added);
        const slices = await dalboAt(dalbo, workspace, ["slices", ...viaRelay()], env);
        passed(slices);

        // Assert
        expect(slices.stdout).toBe("slice-001  -  -  one\n");
        await expect(filesIn(dist)).resolves.toStrictEqual(before);
        await expect(git.asked(), "git was run").resolves.toStrictEqual([]);
      },
    );
  },
);

describe(
  "a build says which it is, installed outside the repo",
  { timeout: SPAWNS_MS, tags: ["slice:045b"] },
  () => {
    it("says which it is, and keeps its commit with what it runs", async () => {
      // Arrange
      const { dist, dalbo } = await installed();
      const workspace = await freshWorkspace();
      const { builtAt, content } = await buildIn(dist);

      // Act
      const version = await dalboAt(dalbo, workspace, ["--version"], {});
      const ran = await dalboAt(
        dalbo,
        workspace,
        ["init", "--store", JSONL_FS, "--root", rootOf(workspace)],
        AS,
      );
      passed(ran);

      // Assert
      expect(version).toMatchObject({ code: 0, stderr: "" });
      expect(version.stdout).toContain(`built ${builtAt} from ${COMMIT}, which landed on main`);
      expect(version.stdout).toContain(content);
      const store = join(rootOf(workspace), "store");
      const names = await readdir(store, { recursive: true });
      const logs = names.filter((name) => name.endsWith("jsonl"));
      const kept = await Promise.all(logs.map((name) => readFile(join(store, name), "utf8")));
      expect(kept.join("\n")).toContain(`"dalboVersion":"${COMMIT}"`);
    });

    it("knows it's a build with its build.json gone, and that it can't say which", async () => {
      // Arrange
      const { dist, dalbo } = await installed();
      const workspace = await freshWorkspace();
      await rm(join(dist, "build.json"));

      // Act
      const { stdout } = await dalboAt(dalbo, workspace, ["--version"], {});

      // Assert
      expect(stdout).toMatch(
        /^dalbo, a build that can't say which it is: .*build\.json can't be read/u,
      );
    });
  },
);

describe("a build's poll hook", { timeout: SPAWNS_MS, tags: ["slice:045b"] }, () => {
  it("starts the dalbo beside it from its poll hook", async () => {
    // Arrange
    const { dalbo, pollHook } = await installed();
    const workspace = await freshWorkspace();
    const input = toolInputSchema.parse(JSON.stringify({ prompt: "/dalbo poll --self" }));
    await rename(dalbo, `${dalbo}.gone`);
    await writeFile(dalbo, 'process.stdout.write("the one beside it\\n");\n');

    // Act
    const { stdout } = await dalboFed(
      pollHook,
      workspace,
      [],
      { ...AS, DALBO_CLANKER: "cl-rv1" },
      input,
    );

    // Assert
    expect(stdout).toContain("the one beside it");
  });
});
