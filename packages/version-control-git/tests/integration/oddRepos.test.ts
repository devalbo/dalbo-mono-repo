import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { gitAsks } from "#tests/helpers/real/asks.ts";
import { checkpointed, pathsOf } from "#tests/helpers/real/made/checkpointed.ts";
import { newPlace } from "#tests/helpers/real/place.ts";
import {
  commits,
  folderCalled,
  headOf,
  newRepo,
  personSets,
  type Repo,
  repoIn,
  writes,
} from "#tests/helpers/real/repo.ts";
import { branchOf } from "#tests/helpers/real/words.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** Two real repos that no scenario of version control's has, since each is of git's own (cl-rp1/979; slice-066). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const [MAIN, SLICE] = [branchOf("main"), branchOf("slice-001")];

describe("a branch that begins at a root, on a line of its own", () => {
  it("is work that isn't from main's line, and what it began with is a failure in git's words", async () => {
    // Arrange
    const repo = await newRepo(newPlace(), "repo");
    await commits(repo, "main's own");
    await repo.git("switch", "--quiet", "--orphan", SLICE);
    const root = await commits(repo, "a beginning of its own");
    const { looks, branches } = gitAsks(repo.place.startsWith({}));

    // Act
    const has = await valueOf(looks.branchHas(repo.folder, SLICE, MAIN));
    const began = branches.sliceStart(repo.folder, SLICE, MAIN);

    // Assert
    expect(has).toStrictEqual({ is: "more" });
    await expect(failureOf(began)).resolves.toContain(
      `rev-parse --verify ${root}^ failed (exit 128): fatal: `,
    );
  });
});

/** A repo with another inside it, at "lib", and settings of each kind that say not to look there. */
const withAnother = async (): Promise<Repo> => {
  const place = newPlace();
  const library = await newRepo(place, "library");
  await commits(library, "the library");
  const repo = await newRepo(place, "repo");
  await repo.git("submodule", "--quiet", "add", library.folder, "lib");
  await repo.git("config", "--file", ".gitmodules", "submodule.lib.ignore", "all");
  await commits(repo, "with the library");
  await personSets(place, { "diff.ignoreSubmodules": "all" });
  return repo;
};

describe("a repo inside this one, moved to another commit", () => {
  it("is committed by a checkpoint of it, whatever the settings say to ignore", async () => {
    // Arrange
    const repo = await withAnother();
    const inside = repoIn(repo.place, folderCalled(repo.place, "repo/lib"));
    writes(inside, "new.txt", "new\n");
    const moved = await commits(inside, "moved on");
    const { checkpoints } = gitAsks(repo.place.startsWith({}));
    const paths = pathsOf("lib");

    // Act
    const changed = await valueOf(checkpoints.changed(repo.folder, paths));
    const made = await checkpointed(checkpoints, repo.folder, {
      paths,
      leavesOut: null,
      between: null,
    });

    // Assert
    expect(changed).toStrictEqual(paths);
    const commit = await headOf(repo);
    expect(made).toStrictEqual({ is: "committed", commit });
    await expect(repo.git("rev-parse", "HEAD:lib")).resolves.toBe(moved);
  });
});
