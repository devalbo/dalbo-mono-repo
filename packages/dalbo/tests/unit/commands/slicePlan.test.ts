import { describe, expect, it } from "vitest";
import { fileTextSchema } from "../../../src/adapters/ports.ts";
import { planTitleSchema } from "../../../src/commands/planFile.ts";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { startSlice } from "../../../src/commands/sliceStart.ts";
import { gitBlobOf } from "../../helpers/fakeContext.ts";
import { asked, IN_REPO, WRITE } from "../../helpers/sliceCommands.ts";
import { refused, start, starting, TEMPLATE } from "../../helpers/sliceStarting.ts";

/** `slice start --title`: the plan drafted from the template (slice-002a1's plan, Design 7). */

const title = (raw: string) => planTitleSchema.parse(raw);

describe("slice start --title", () => {
  it("drafts the plan from the template with the title, no how-to, the day's date, and names the template as its source", async () => {
    const fake = starting();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const result = await startSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      start({ planFrom: null, title: title("Draft it $& for me") }),
    );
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
    expect(result.success && result.data.branch).toBe(branch);
    expect(fake.files.get(`/repo/docs/dalbo/plans/${branch}.md`)).toBe(drafted);
    expect(result.success && result.data.signed[0].fact).toMatchObject({
      from: "/repo/docs/dalbo/plans/TEMPLATE.md",
      planBlob: gitBlobOf(fileTextSchema.parse(drafted)),
    });
  });

  it("refuses both --plan-from and --title, neither, and a title of more than one line", async () => {
    const fake = starting();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const oneOf = {
      code: "PLAN_INVALID",
      message:
        "slice start takes --plan-from or --title\ngive one of the two: a plan's file, or a title for dalbo to draft one",
    };
    expect(await refused(fake, { title: title("both") })).toEqual(oneOf);
    expect(await refused(fake, { planFrom: null })).toEqual(oneOf);
    expect(await refused(fake, { planFrom: null, title: title("two\nlines") })).toEqual({
      code: "PLAN_INVALID",
      message: "a plan's title is one line\ngive --title a title with no line breaks",
    });
    expect(fake.startsAsked).toEqual([]);
  });
});
