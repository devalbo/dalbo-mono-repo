import { REPO_ID } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { fileTextSchema } from "dalbo-facts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { updateSlice } from "#src/commands/sliceSet.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { sourceOf } from "#src/commands/sliceStartChecks.ts";
import { gitBlobOf, path } from "#tests/helpers/fakeContext.ts";
import { asked, id, IN_REPO, set, WRITE } from "#tests/helpers/sliceCommands.ts";
import { dataOf, errorOf, plainError } from "#tests/helpers/plainError.ts";
import { MAIN_HEAD, PLAN, refused, start, starting } from "#tests/helpers/sliceStarting.ts";

/** `slice start` on the fake, at the top: a slice, its plan, its branch (`sliceStarting.ts`). */

const BRANCH = "slice-001-plan-the-start";

const FILLED = fileTextSchema.parse(
  PLAN.replace("# slice-NNN:", "# slice-001:").replace(
    "Branch `slice-NNN-<short>`",
    `Branch \`${BRANCH}\``,
  ),
);

const PLANNED = { path: `docs/dalbo/plans/${BRANCH}.md`, blob: gitBlobOf(FILLED) };

/** The two rows a start writes: the start, and the slice planned. */
const STARTED = [
  {
    type: "sliceStartedOnBranch",
    repoId: REPO_ID,
    atTime: "2026-12-05T23:00:01.000Z",
    sliceId: "slice-001",
    sliceBranchName: BRANCH,
    startsFromBranchName: "main",
    docLocation: PLANNED.path,
    docBlob: PLANNED.blob,
    planDraftedIn: "plans/new.md",
  },
  {
    type: "sliceStateSet",
    repoId: REPO_ID,
    atTime: "2026-12-05T23:00:01.000Z",
    sliceId: "slice-001",
    sliceState: "planned",
    stateReason: null,
    atCommit: null,
    note: null,
  },
];

describe("slice start", () => {
  it("records the start and planned, writes the plan filled in, and asks Code for the branch", async () => {
    // Arrange
    const fake = starting({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start({}));

    // Assert
    expect(dataOf(result).signed.map((each) => each.fact)).toStrictEqual(STARTED);
    expect([dataOf(result).branch, dataOf(result).onto, dataOf(result).plan]).toStrictEqual([
      BRANCH,
      "main",
      PLANNED.path,
    ]);
    expect(fake.files.get(`/repo/${PLANNED.path}`)).toBe(FILLED);
    expect(fake.startsAsked).toStrictEqual([
      {
        slice: "slice-001",
        branch: BRANCH,
        onto: MAIN_HEAD,
        plan: PLANNED,
        made: false,
        into: null,
      },
    ]);
  });
});

describe("slice start: the plan in the working copy", () => {
  it("refuses a plan already at its path, writing nothing", async () => {
    // Arrange
    const there = "/repo/docs/dalbo/plans/slice-001-plan-the-start.md";
    const fake = starting({ more: { [there]: "someone's own\n" } });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    await expect(refused(fake, {})).resolves.toStrictEqual({
      code: "PLAN_EXISTS",
      message:
        "docs/dalbo/plans/slice-001-plan-the-start.md is in the working copy already, where slice start writes the plan\nmove it aside, or give --short for another branch and plan",
    });
    expect(fake.files.get(there)).toBe("someone's own\n");
    expect(fake.startsAsked).toStrictEqual([]);
  });

  it("writes no plan and asks for no branch when a store refuses the facts", async () => {
    // Arrange
    const fake = starting({ failAtFact: 2 });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    await expect(refused(fake, {})).resolves.toMatchObject({ code: "STORE_WRITE_FAILED" });
    expect(fake.files.has("/repo/docs/dalbo/plans/slice-001-plan-the-start.md")).toBe(false);
    expect(fake.startsAsked).toStrictEqual([]);
  });
});

describe("slice start: a plan that can't be written", () => {
  it("refuses, the start recorded, when the plan can't be written, asking for no branch", async () => {
    // Arrange
    const fake = starting({ readOnly: ["/repo/docs/dalbo/plans"] });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start({}));

    // Assert
    expect(plainError(errorOf(result))).toStrictEqual({
      code: "PLAN_WRITE_FAILED",
      message:
        "slice-001 is started, but its plan couldn't be written to docs/dalbo/plans/slice-001-plan-the-start.md: Error: EACCES: permission denied, open '/repo/docs/dalbo/plans/slice-001-plan-the-start.md'\nits text is on stdout (this on stderr): make docs/dalbo/plans writable, then run this slice start again, which writes it and gives the git commands",
    });
    expect(errorOf(result).output).toBe(
      PLAN.replace("# slice-NNN", "# slice-001").replace(
        "Branch `slice-NNN-<short>`",
        "Branch `slice-001-plan-the-start`",
      ),
    );
    expect(fake.printed).toStrictEqual([]);
    expect([...fake.rows.sqlite.values()].map((row) => row.fact.type)).toContain(
      "sliceStartedOnBranch",
    );
    expect(fake.startsAsked).toStrictEqual([]);
  });
});

describe("slice start: a slice planned already", () => {
  it("writes only the start for a slice planned already, its plan from where it runs", async () => {
    // Arrange
    const fake = starting({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "planned" }));

    // Act
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ planFrom: path("../../plans/new.md") }),
    );

    // Assert
    expect(dataOf(result).signed.map((each) => each.fact.type)).toStrictEqual([
      "sliceStartedOnBranch",
    ]);
  });
});

describe("slice start: where its plan came from, kept (slice-003a3, Design 8)", () => {
  it("keeps a plan in the repo by its path from the root, and one outside it by its name alone", async () => {
    // Arrange
    const fake = starting({ more: { "/home/someone/drafts/outside.md": PLAN } });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ planFrom: path("/home/someone/drafts/outside.md") }),
    );

    // Assert
    expect(dataOf(result).signed[0].fact).toMatchObject({
      planDraftedIn: "outside.md",
    });
  });

  it("reads a source held before, a full path, as a start keeps it now, and one kept so as it is", () => {
    // Arrange
    const root = path("/repo");

    // Act, Assert
    expect(sourceOf(root, path("/repo/plans/new.md"))).toBe("plans/new.md");
    expect(sourceOf(root, path("/repository/plans/new.md"))).toBe("new.md");
    expect(sourceOf(root, path("plans/new.md"))).toBe("plans/new.md");
  });
});
