import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { branchNameSchema, fileTextSchema } from "dalbo-facts";
import { jsonFilesAt } from "dalbo-store-json";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import type { ErrorCode } from "#src/commands/result.ts";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { type At, LINE, name, PAGE, records, recordsOver, refused } from "./given.ts";
import { type changedFileSchema, systemWordsSchema } from "dalbo-version-control";

/** `records checkpoint` refused (slice-033b, Design 2): what stops it, and that nothing is committed. */

const FILES = jsonFilesAt(JSON_ROOT);

/** What a checkpoint refused says. */
const refusing = async (at: At, ...more: readonly z.input<typeof changedFileSchema>[]) => {
  const { code, printed } = await cli(at.fake, ...LINE, ...more);
  expect(code).toBe(2);
  return printed.join("\n");
};

/** Something that stops a checkpoint: what it is, how it's come about, and how it's refused. */
type Stopped = readonly [
  what: "another branch" | "no branch" | "a merge" | "a file staged",
  change: (at: At) => Promise<void>,
  code: ErrorCode,
  words: z.input<typeof systemWordsSchema>,
];

const STOPPED: readonly Stopped[] = [
  [
    "another branch",
    ({ git }) => git.branch(branchNameSchema.parse("main")),
    "NOT_ON_RECORDS",
    "main is checked out",
  ],
  ["no branch", ({ git }) => git.branch(null), "NOT_ON_RECORDS", "no branch is checked out"],
  [
    "a merge",
    ({ git }) => git.merging(true),
    "CHECKPOINT_MERGING",
    "a merge is under way on records",
  ],
  ["a file staged", ({ git }) => git.stage(name(PAGE)), "CHECKPOINT_STAGED", PAGE],
];

describe("a checkpoint refused, nothing committed", () => {
  it("for a store with no JSON store", async () => {
    // Act, Assert
    const pair = await recordsOver("sqlite", () => ({}));
    const refusal = await refusing(pair);
    expect(refusal).toMatch(refused("JSON_STORE_REQUIRED"));
  });

  it.each(STOPPED)("for %s", async (_what, change, code, words) => {
    // Arrange
    const at = await records();
    await change(at);

    // Act
    const refusal = await refusing(at);

    // Assert
    expect(refusal).toMatch(refused(code));
    expect(refusal).toContain(words);
    await expect(at.git.commits()).resolves.toStrictEqual([]);
  });

  it("for a path with no change, each named, however many times it was given", async () => {
    // Act
    const fake = await records();
    const refusal = await refusing(fake, "docs/none.md", "docs/none.md", "docs/also.md");

    // Assert
    expect(refusal).toMatch(refused("PATH_NOT_CHANGED"));
    expect(refusal).toContain("no change to commit at: docs/none.md, docs/also.md\n");
  });
});

describe("a checkpoint with nothing to commit, or refused its commit", () => {
  it("for nothing to commit", async () => {
    // Arrange
    const at = await records();
    await cli(at.fake, ...LINE);

    // Act, Assert
    const refusal = await refusing(at);
    expect(refusal).toMatch(refused("CHECKPOINT_NOTHING"));
  });

  it("in the hook's own words, a line each, nothing staged", async () => {
    // Arrange
    const at = await records();
    await at.git.refusing(systemWordsSchema.parse("one\ntwo"));

    // Act, Assert
    await expect(refusing(at)).resolves.toBe(
      "dalbo: COMMIT_REFUSED: git refused the commit, and nothing is staged:\n  one\n  two",
    );
    await expect(at.git.staged()).resolves.toStrictEqual([]);
  });

  it("for something else staged as it ran, all of it left", async () => {
    // Arrange
    const at = await records();
    const other = name("docs/other.md");
    await at.git.file(other, fileTextSchema.parse("another's\n"));
    await at.git.beforeCommit(() => at.git.stage(other));

    // Act, Assert
    const refusal = await refusing(at);
    expect(refusal).toMatch(refused("CHECKPOINT_CHANGED"));
    await expect(at.git.staged()).resolves.toContain(other);
  });
});

describe("a root whose top isn't given", () => {
  type Top = Fake["ctx"]["workingFolder"]["top"];
  const checkpointWith = async (top: Top) => {
    const { fake } = await records();
    const workingFolder = { ...fake.ctx.workingFolder, top };
    return cli({ ...fake, ctx: { ...fake.ctx, workingFolder } }, ...LINE);
  };

  it("is thrown where it's in no repo, naming the root", async () => {
    // Act
    const asked = checkpointWith(() => Promise.resolve(null));

    // Assert
    await expect(asked).rejects.toThrow(
      `the JSON store's root, ${FILES.root}, isn't in a git repo`,
    );
  });

  it("is thrown in its own words where it couldn't be asked, never as being in none", async () => {
    // Act
    const asked = checkpointWith(() => Promise.reject(new Error("dubious ownership")));

    // Assert
    await expect(asked).rejects.toThrow(/^dubious ownership$/u);
  });
});
