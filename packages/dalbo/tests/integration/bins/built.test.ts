import { execFile } from "node:child_process";
import { cp, mkdir, readdir, readFile, rename, rm, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { tempFolder } from "dalbo-vitest-preset";
import { commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { beforeAll, describe, expect, it } from "vitest";
import { toolInputSchema } from "#src/adapters/ports.ts";
import { buildSchema } from "#src/workspace/shipped/build.contract.ts";
import { noGit } from "#tests/helpers/git/noGit.ts";
import { passed, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { dalboAt, freshWorkspace, relayForTests } from "#tests/helpers/realDalbo.ts";

/**
 * dalbo built for real, by `bin/build.ts`, put in a folder outside the repo, and run there (slice-045b): each test takes a copy of
 * the one build. What the build asks of git a stand-in answers, so no test reaches real git.
 */

/** Each test starts a built dalbo several times. */
const SPAWNS_MS = 120_000;
const PACKAGE = join(import.meta.dirname, "..", "..", "..");
const COMMIT = commitSchema.parse("a".repeat(40));
const AS = { DALBO_AUTHOR: "devalbo" } as const;
const viaRelay = relayForTests();

/** All the build asks: whether its files are tracked and committed, the commit, and `main`'s line. Asked anything else, it fails. */
const STAND_IN = `#!/bin/sh
case "$*" in
  "ls-files --error-unmatch "*) echo there ;;
  "rev-parse HEAD" | "rev-list --first-parent main") echo ${COMMIT} ;;
  "status --porcelain -- "*) ;;
  *) exit 1 ;;
esac
`;

/** dalbo built into `folder`, by the command itself. */
const buildInto = async (folder: FilePath) => {
  const bin = filePathSchema.parse(tempFolder("dalbo-git-"));
  await writeFile(join(bin, "git"), STAND_IN, { mode: 0o755 });
  return promisify(execFile)(process.execPath, [join(PACKAGE, "bin", "build.ts"), folder], {
    env: { ...process.env, PATH: `${bin}:${process.env["PATH"] ?? ""}`, NO_COLOR: "1" },
  });
};

/** The libraries that aren't ours, each from the package of ours that asks for it: what an install puts beside dalbo. */
const OUTSIDE = [
  ["dalbo", "zod"],
  ["dalbo", "@optique/core"],
  ["store-evolu", "@evolu/common"],
  ["store-evolu", "@evolu/nodejs"],
  ["store-sqlite", "drizzle-orm"],
] as const;

const made: { dist?: FilePath } = {};
const distMade = (): FilePath => filePathSchema.parse(made.dist);

beforeAll(async () => {
  const dist = filePathSchema.parse(join(tempFolder("dalbo-built-"), "dist"));
  await buildInto(dist);
  made.dist = dist;
}, SPAWNS_MS);

/** The build as another repo would have it: `node_modules/dalbo/dist`, its libraries beside it. */
const installed = async () => {
  const modules = join(tempFolder("dalbo-installed-"), "node_modules");
  const dist = join(modules, "dalbo", "dist");
  await cp(distMade(), dist, { recursive: true });
  for (const [ours, name] of OUTSIDE) {
    await mkdir(join(modules, name, ".."), { recursive: true });
    await symlink(join(PACKAGE, "..", ours, "node_modules", name), join(modules, name));
  }
  const bin = (name: "dalbo" | "pollHook") =>
    filePathSchema.parse(join(dist, "app", "bin", `${name}.mjs`));
  return { dist, dalbo: bin("dalbo"), pollHook: bin("pollHook") };
};

const buildIn = async (dist: ReturnType<typeof join>) =>
  buildSchema.parse(JSON.parse(await readFile(join(dist, "build.json"), "utf8")));

const filesIn = async (folder: ReturnType<typeof join>) =>
  (await readdir(folder, { recursive: true })).toSorted();

describe("a build", { timeout: SPAWNS_MS, tags: ["slice:045b"] }, () => {
  it("holds the same, built again in another folder, and says so", async () => {
    // Arrange
    const again = filePathSchema.parse(join(tempFolder("dalbo-built-"), "elsewhere"));

    // Act
    const { stdout } = await buildInto(again);

    // Assert
    const [one, two] = [await buildIn(distMade()), await buildIn(again)];
    expect(two).toEqual({ ...one, builtAt: two.builtAt });
    expect(one).toMatchObject({ commit: COMMIT, from: "landed" });
    expect(await filesIn(again)).toEqual(await filesIn(distMade()));
    expect(stdout).toContain(`from ${COMMIT}, which landed on main; content ${one.content}`);
  });

  it("is never made in a folder that holds something, which is left as it was", async () => {
    // Arrange
    const folder = filePathSchema.parse(tempFolder("dalbo-kept-"));
    await writeFile(join(folder, "mine.txt"), "mine");

    // Act, Assert
    await expect(buildInto(folder)).rejects.toThrow("isn't empty");
    expect(await readdir(folder)).toEqual(["mine.txt"]);
  });
});

describe(
  "a build, installed outside the repo",
  { timeout: SPAWNS_MS, tags: ["slice:045b"] },
  () => {
    it.for(["sqlite", "evolu", "jsonl-fs", "parity", "trio"] as const)(
      "sets up a store, writes and reads it, and changes nothing of its own: %s",
      async (store) => {
        // Arrange
        const [{ dist, dalbo }, workspace, git] = [
          await installed(),
          await freshWorkspace(),
          await noGit(),
        ];
        const before = await filesIn(dist);
        const env = { ...AS, ...git.on };
        const root = store === "jsonl-fs" || store === "trio" ? ["--root", rootOf(workspace)] : [];

        // Act
        passed(await dalboAt(dalbo, workspace, ["init", "--store", store, ...root], env));
        passed(
          await dalboAt(dalbo, workspace, ["slice", "add", "--name", "one", ...viaRelay()], env),
        );
        const slices = passed(await dalboAt(dalbo, workspace, ["slices", ...viaRelay()], env));

        // Assert
        expect(slices.stdout).toBe("slice-001  -  -  one\n");
        expect(await filesIn(dist)).toEqual(before);
        expect(await git.asked(), "git was run").toEqual([]);
      },
    );

    it("says which it is, and keeps its commit with what it runs", async () => {
      // Arrange
      const [{ dist, dalbo }, workspace] = [await installed(), await freshWorkspace()];
      const { builtAt, content } = await buildIn(dist);

      // Act
      const version = await dalboAt(dalbo, workspace, ["--version"]);
      passed(
        await dalboAt(
          dalbo,
          workspace,
          ["init", "--store", "jsonl-fs", "--root", rootOf(workspace)],
          AS,
        ),
      );

      // Assert
      expect(version).toMatchObject({ code: 0, stderr: "" });
      expect(version.stdout).toContain(`built ${builtAt} from ${COMMIT}, which landed on main`);
      expect(version.stdout).toContain(content);
      const store = join(rootOf(workspace), "store");
      const logs = (await readdir(store, { recursive: true })).filter((name) =>
        name.endsWith("jsonl"),
      );
      const kept = await Promise.all(logs.map((name) => readFile(join(store, name), "utf8")));
      expect(kept.join("\n")).toContain(`"dalboVersion":"${COMMIT}"`);
    });

    it("knows it's a build with its build.json gone, and that it can't say which", async () => {
      // Arrange
      const [{ dist, dalbo }, workspace] = [await installed(), await freshWorkspace()];
      await rm(join(dist, "build.json"));

      // Act
      const { stdout } = await dalboAt(dalbo, workspace, ["--version"]);

      // Assert
      expect(stdout).toMatch(
        /^dalbo, a build that can't say which it is: .*build\.json can't be read/u,
      );
    });

    it("starts the dalbo beside it from its poll hook", async () => {
      // Arrange
      const [{ dalbo, pollHook }, workspace] = [await installed(), await freshWorkspace()];
      const input = toolInputSchema.parse(JSON.stringify({ prompt: "/dalbo poll --self" }));
      await rename(dalbo, `${dalbo}.gone`);
      await writeFile(dalbo, 'process.stdout.write("the one beside it\\n");\n');

      // Act
      const { stdout } = await dalboAt(
        pollHook,
        workspace,
        [],
        { ...AS, DALBO_CLANKER: "cl-rv1" },
        input,
      );

      // Assert
      expect(stdout).toContain("the one beside it");
    });
  },
);
