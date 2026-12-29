import { describe, expect, it } from "vitest";
import { type BranchName, fileTextSchema, branchNameSchema, planPathSchema } from "dalbo-facts";
import { path } from "#tests/helpers/fakeContext.ts";
import { out, scripted } from "#tests/helpers/git/scriptedGit.ts";

const HERE = path("/r");
const OLDEST = "fedcba9876543210fedcba9876543210fedcba98";
const HEAD = "0123456789abcdef0123456789abcdef01234567";
const BLOB = "3333333333333333333333333333333333333333";

const MAIN = branchNameSchema.parse("main");
const NONE = out("", 1);

const head = (name: BranchName) => `rev-parse --verify --quiet refs/heads/${name}^{commit}`;

describe("Code in git: the repo", () => {
  it("names the repo by its first root commit, the oldest", async () => {
    // Arrange
    const { code } = scripted({ "rev-list --max-parents=0 HEAD": out(`${HEAD}\n${OLDEST}\n`) });

    // Act, Assert
    expect(await code.repoIdentity(HERE)).toBe(OLDEST);
  });

  it("throws when the repo has no root commit", async () => {
    // Arrange
    const { code } = scripted({ "rev-list --max-parents=0 HEAD": out("\n") });

    // Act, Assert
    await expect(code.repoIdentity(HERE)).rejects.toThrow("no root commit");
  });

  it("reads the commit checked out", async () => {
    // Arrange
    const { code } = scripted({ "rev-parse HEAD": out(`${HEAD}\n`) });

    // Act, Assert
    expect(await code.head(HERE)).toBe(HEAD);
  });

  it("reads its folder, and throws with git's own words when git fails", async () => {
    // Arrange
    const top = scripted({ "rev-parse --show-toplevel": out("/top\n") });

    // Act, Assert
    expect(await top.code.repoRoot(HERE)).toBe("/top");

    // Arrange
    const failing = scripted({ "rev-parse --show-toplevel": out("", 128, "fatal: not a repo\n") });

    // Act, Assert
    await expect(failing.code.repoRoot(HERE)).rejects.toThrow(
      "git rev-parse --show-toplevel failed (exit 128): fatal: not a repo",
    );
  });
});

describe("Code in git: what the repo holds", () => {
  it("says whether the working tree has changes", async () => {
    // Arrange
    const status = "status --porcelain";

    // Act, Assert
    expect(await scripted({ [status]: out(" M a.ts\n") }).code.hasUncommitted(HERE)).toBe(true);
    expect(await scripted({ [status]: out("") }).code.hasUncommitted(HERE)).toBe(false);
  });

  it("says whether a branch holds a file, by the whole tree, not the folder it runs in", async () => {
    // Arrange
    const plan = planPathSchema.parse("docs/dalbo/plans/slice-003-some-short-name.md");
    const asked = `ls-tree --full-tree --name-only refs/heads/main -- ${plan}`;

    // Act, Assert
    expect(await scripted({ [asked]: out(`${plan}\n`) }).code.holds(HERE, MAIN, plan)).toBe(true);
    expect(await scripted({ [asked]: out("") }).code.holds(HERE, MAIN, plan)).toBe(false);
  });

  it("hashes text as git would commit it, given on stdin, writing nothing", async () => {
    // Arrange
    const { code, seen } = scripted({ "hash-object --stdin": out(`${BLOB}\n`) });

    // Act, Assert
    expect(await code.hashOf(HERE, fileTextSchema.parse("# a plan\n"))).toBe(BLOB);
    expect(seen).toEqual([{ args: ["hash-object", "--stdin"], input: "# a plan\n" }]);
  });
});

describe("Code in git: where work starts", () => {
  it("is a branch's head, asked by its full ref", async () => {
    // Arrange
    const { code, seen } = scripted({ [head(MAIN)]: out(`${HEAD}\n`) });

    // Act, Assert
    expect(await code.whereWorkStarts(HERE, MAIN)).toBe(HEAD);
    expect(seen.map((each) => each.args.join(" "))).toEqual([head(MAIN)]);
  });

  it("is null for a branch that isn't there, and git's words for any other failure", async () => {
    // Act, Assert
    expect(await scripted({ [head(MAIN)]: NONE }).code.whereWorkStarts(HERE, MAIN)).toBeNull();

    // Arrange
    const broken = scripted({ [head(MAIN)]: out("", 128, "fatal: bad object") });

    // Act, Assert
    await expect(broken.code.whereWorkStarts(HERE, MAIN)).rejects.toThrow("fatal: bad object");
  });
});
