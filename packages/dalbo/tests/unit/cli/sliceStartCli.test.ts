import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { commitSchema } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import { workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** `dalbo slice start` on the command line, out of `main.test.ts` when it reached its limit (slice-022c). */

const ADD = [
  "slice",
  "add",
  "--name",
  "promote the minimum from the archive",
  "--author",
  "devalbo",
];

const TEMPLATE = readFileSync(
  join(import.meta.dirname, "../../../../../docs/dalbo/plans/TEMPLATE.md"),
  "utf8",
);

/** A workspace with the template, a plan at /repo/plans/new.md, `main`, and slice-001 started. */
const startedOne = async () => {
  const fake = workspace({
    files: {
      ...workspaceFiles("dalbo-mono-repo"),
      "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE,
      "/repo/plans/new.md": TEMPLATE.replace("<title>", "Start it here"),
    },
    code: { branches: { main: commitSchema.parse("a".repeat(40)) } },
  });
  await cli(fake, ...ADD);
  const started = await cli(
    fake,
    "slice",
    "start",
    "slice-001",
    "--plan-from",
    "/repo/plans/new.md",
    "--short",
    "start-it",
    "--author",
    "devalbo",
  );
  return { fake, started };
};

describe("dalbo's command line: slice start", () => {
  it("starts a slice, and says what it wrote and where", async () => {
    // Act
    const { fake, started } = await startedOne();

    // Assert
    expect(started.code).toBe(0);
    expect(started.printed).toStrictEqual([
      expect.stringMatching(
        /^dalbo: slice-001 sliceStartedOnBranch [\w-]{8} to sqlite and evolu$/u,
      ),
      expect.stringMatching(/^dalbo: slice-001 sliceStateSet [\w-]{8} to sqlite and evolu$/u),
      "dalbo: slice-001 starts on slice-001-start-it, from main, with docs/dalbo/plans/slice-001-start-it.md",
      `dalbo: it's in /repo, on branch slice-001-start-it, from main at ${"a".repeat(40)}\n  before the first line of code: git merge main`,
    ]);
    expect(fake.startsAsked.map((each) => each.branch)).toStrictEqual(["slice-001-start-it"]);

    // Act
    const again = await cli(
      fake,
      "slice",
      "start",
      "slice-001",
      "--plan-from",
      "/repo/plans/new.md",
      "--short",
      "start-it",
      "--author",
      "devalbo",
    );

    // Assert
    expect(again.printed[0]).toMatch(/^dalbo: SLICE_STARTED: slice-001 started already/u);
  });
});

describe("dalbo's command line: slices, after a start", () => {
  it("is followed by slices saying the branch isn't made, and asking for the commands again", async () => {
    // Arrange
    const { fake } = await startedOne();

    // Act, Assert
    const told = await cli(fake, "slices");
    expect(told.printed).toStrictEqual([
      "slice-001  planned  -  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-start-it.md\n  started, but branch slice-001-start-it isn't made\n    run the git commands below",
    ]);
    expect(fake.startsAsked.map((each) => each.branch)).toStrictEqual([
      "slice-001-start-it",
      "slice-001-start-it",
    ]);
    // --store is gone: DALBO_STORE picks the store, for tests (slice-002a2, Design 1).
    const stores = await cli(fake, "slices", "--store", "evolu");
    expect(stores.code).toBe(2);
    // A read has an author too: with neither, slices is refused (Design 2).
    const nobody = await cli(workspace({ author: undefined }), "slices");
    expect(nobody.printed).toStrictEqual([
      "dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one\n  set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>",
    ]);
  });
});

describe("dalbo's command line: slice start --title", () => {
  it("drafts the plan from the template, with no --plan-from", async () => {
    // Arrange
    const fake = workspace({
      files: {
        ...workspaceFiles("dalbo-mono-repo"),
        "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE,
      },
      code: { branches: { main: commitSchema.parse("a".repeat(40)) } },
    });
    await cli(fake, ...ADD);

    // Act
    const started = await cli(
      fake,
      "slice",
      "start",
      "slice-001",
      "--title",
      "Drafted for me",
      "--author",
      "devalbo",
    );

    // Assert
    expect(started.code).toBe(0);
    expect(started.printed.at(-2)).toBe(
      "dalbo: slice-001 starts on slice-001-drafted-for-me, from main, with docs/dalbo/plans/slice-001-drafted-for-me.md",
    );
  });
});
