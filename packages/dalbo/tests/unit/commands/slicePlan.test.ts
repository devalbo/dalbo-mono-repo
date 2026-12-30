import { dataOf } from "#tests/helpers/plainError.ts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { fileTextSchema } from "dalbo-facts";
import { planTitleSchema } from "#src/commands/planning/planLines.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { gitBlobOf } from "#tests/helpers/fakeContext.ts";
import { asked, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { refused, start, starting, TEMPLATE } from "#tests/helpers/sliceStarting.ts";

/** `slice start --title`: the plan drafted from the template (slice-002a1's plan, Design 7). */

const title = (raw: z.input<typeof planTitleSchema>) => planTitleSchema.parse(raw);

describe("slice start --title", () => {
  it("drafts the plan from the template with the title, no how-to, the day's date, and names the template as its source", async () => {
    // Arrange
    const fake = starting({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ planFrom: null, title: title("Draft it $& for me") }),
    );

    // Assert
    const branch = "slice-001-draft-it-for";
    const drafted = TEMPLATE.replace(
      "# slice-NNN: <title>",
      () => "# slice-001: Draft it $& for me",
    )
      .replace("Branch `slice-NNN-<short>`", `Branch \`${branch}\``)
      .replace(/^How to use this template:[\s\S]*?\n\n/mu, "")
      .replaceAll("<date>", "2026-12-05");
    expect(drafted).not.toContain("How to use this template");
    expect(drafted).toContain("**State: drafted 2026-12-05, not approved yet.**");
    expect(dataOf(result).branch).toBe(branch);
    expect(fake.files.get(`/repo/docs/dalbo/plans/${branch}.md`)).toBe(drafted);
    expect(dataOf(result).signed[0].fact).toMatchObject({
      planDraftedIn: "docs/dalbo/plans/TEMPLATE.md",
      docBlob: gitBlobOf(fileTextSchema.parse(drafted)),
    });
  });
});

describe("slice start --title, refused", () => {
  it("refuses a title of more than one line (both or neither is the parser's, START-25)", async () => {
    // Arrange
    const fake = starting({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act, Assert
    await expect(
      refused(fake, { planFrom: null, title: title("two\nlines") }),
    ).resolves.toStrictEqual({
      code: "PLAN_INVALID",
      message: "a plan's title is one line\ngive --title a title with no line breaks",
    });
    expect(fake.startsAsked).toStrictEqual([]);
  });
});
