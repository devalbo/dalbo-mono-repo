import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import {
  BRANCH,
  FOLDER,
  PART,
  withPart,
  world,
  type World,
} from "#tests/helpers/git/startGit/bothWays.ts";
import type { Word } from "#tests/helpers/git/startGit/repo.ts";

/** `slice start --in`, as it's typed (slice-044): its words read, and each kind of slice started or refused. */

const typed = (at: World, ...words: readonly Word[]) =>
  cli(at, "slice", "start", ...words, "--author", "devalbo");
const PLAN = ["--plan-from", "/drafts/new.md"];

describe("slice start --in, typed", () => {
  it("makes the folder, the branch and its commit, and says what comes first", async () => {
    // Arrange
    const at = await world({});

    // Act
    const { code, printed } = await typed(at, "slice-001", ...PLAN, "--in", FOLDER);

    // Assert
    expect(code).toBe(0);
    expect(at.git.checkouts.get(FOLDER)).toMatchObject({ branch: BRANCH });
    expect(printed[0]).toContain("no install was run");
    expect(printed.at(-1)).toContain("before the first line of code: git merge main");
  });

  it("writes nothing in the main checkout, its plan's file least of all", async () => {
    // Arrange
    const at = await world({});
    const inMain = () => [...at.files].filter(([file]) => file.startsWith("/repo/"));
    const before = inMain();

    // Act
    const { code } = await typed(at, "slice-001", ...PLAN, "--in", FOLDER);

    // Assert
    expect(code).toBe(0);
    expect(inMain()).toStrictEqual(before);
  });

  it("takes a folder from where it's typed", async () => {
    // Arrange
    const at = await world({});

    // Act
    const { code } = await typed(at, "slice-001", ...PLAN, "--in", "../../../w/dalbo-044");

    // Assert
    expect(code).toBe(0);
    expect([...at.git.checkouts.keys()]).toContain(FOLDER);
  });
});

describe("slice start --in, typed for a part", () => {
  it("starts a purpose subslice with no plan, on its parent's branch", async () => {
    // Arrange
    const at = await withPart();

    // Act
    const { code, printed } = await typed(at, PART, "--in", `${FOLDER}-part`);

    // Assert
    expect(code).toBe(0);
    expect(printed.at(-1)).toContain(`git merge ${BRANCH}`);
  });
});

describe("slice start --in, typed wrong", () => {
  it("refuses a purpose subslice's title, with nothing made", async () => {
    // Arrange
    const at = await withPart();

    // Act
    const { code, printed } = await typed(at, PART, "--title", "A part", "--in", `${FOLDER}-part`);

    // Assert
    expect(code).toBe(2);
    expect(printed[0]).toContain("VALUE_INVALID");
    expect(at.git.checkouts.has(path(`${FOLDER}-part`))).toBe(false);
  });

  it("refuses a slice given neither a plan nor a title, with nothing made", async () => {
    // Arrange
    const at = await world({});

    // Act
    const { code, printed } = await typed(at, "slice-001", "--in", FOLDER);

    // Assert
    expect(code).toBe(2);
    expect(printed[0]).toBe("dalbo: No matching option found.");
    expect(at.git.checkouts.has(FOLDER)).toBe(false);
  });
});
