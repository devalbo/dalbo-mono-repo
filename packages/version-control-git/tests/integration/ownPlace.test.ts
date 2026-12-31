import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import { valueOf } from "dalbo-version-control/shared-test";
import { gitAsks } from "#tests/helpers/real/asks.ts";
import { asItIs } from "#tests/helpers/real/made/was.ts";
import { newPlace } from "#tests/helpers/real/place.ts";
import { commits, newRepo, personSets, type Repo, writes } from "#tests/helpers/real/repo.ts";

/** The suite never reaches a person's git, however it was started: a hook is given `GIT_DIR`, which wins over the folder (slice-066, Design 12). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const SETTINGS = "[user]\n\tname = Somebody Else\n";
/** Somebody's own repo and settings, and this run started as a hook of that repo's is. */
const startedAsAHook = async (): Promise<Repo> => {
  const theirs = await newRepo(newPlace(), "theirs");
  writes(theirs, "a.txt", "theirs\n");
  await commits(theirs, "theirs");
  const home = join(theirs.place.root, "their-home");
  mkdirSync(home);
  writeFileSync(join(home, ".gitconfig"), SETTINGS);
  vi.stubEnv("GIT_DIR", join(theirs.folder, ".git"));
  vi.stubEnv("GIT_WORK_TREE", theirs.folder);
  vi.stubEnv("GIT_INDEX_FILE", join(theirs.folder, ".git", "index"));
  vi.stubEnv("GIT_CONFIG_GLOBAL", join(home, ".gitconfig"));
  vi.stubEnv("HOME", home);
  return theirs;
};
const settingsOf = ({ place }: Repo) =>
  readFileSync(join(place.root, "their-home", ".gitconfig"), "utf8");

describe("the suite, started as a hook is", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("makes its repos in a place of its own, and leaves somebody's repo and settings as they were", async () => {
    // Arrange
    const theirs = await startedAsAHook();
    const was = await asItIs(theirs);

    // Act
    const place = newPlace();
    await personSets(place, { "user.name": "Nobody" });
    const ours = await newRepo(place, "ours");
    writes(ours, "b.txt", "ours\n");
    const commit = await commits(ours, "ours");

    // Assert
    await expect(asItIs(theirs)).resolves.toStrictEqual(was);
    expect(settingsOf(theirs)).toBe(SETTINGS);
    expect(existsSync(join(ours.folder, ".git", "HEAD"))).toBe(true);
    await expect(ours.git("log", "--format=%H %an")).resolves.toBe(`${commit} Nobody`);
  });

  it("asks its own repo, and not the hook's", async () => {
    // Arrange
    await startedAsAHook();
    const ours = await newRepo(newPlace(), "ours");
    const commit = await commits(ours, "ours");

    // Act
    const { folder } = gitAsks(ours.place.startsWith({}));
    const [at, top] = await Promise.all([
      valueOf(folder.at(ours.folder)),
      valueOf(folder.top(ours.folder)),
    ]);

    // Assert
    expect([at, top]).toStrictEqual([commit, ours.folder]);
  });
});
