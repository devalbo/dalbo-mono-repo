import { describe, expect, it } from "vitest";
import { readPlan } from "#src/commands/planning/planFile.ts";
import { planTextSchema, templateHeadings } from "#src/commands/planning/planText.ts";
import {
  OURS,
  TEMPLATE,
  written,
  TITLED,
  refusal,
  HEADINGS,
} from "#tests/unit/commands/slices/plansWritten.ts";

/** What each refusal says to do, on the line after why (Design 13). */
const FROM_TEMPLATE =
  "\nwrite it from docs/dalbo/plans/TEMPLATE.md, or give --title for dalbo to draft it";

const SLICE_ID = "\nleave it slice-NNN, for slice start to fill in, or give the slice's id";

describe("the plan template", () => {
  it("has the sections every plan has, bare and in order", () => {
    // Act, Assert
    expect(templateHeadings(TEMPLATE)).toStrictEqual([
      "Why this slice",
      "Interview",
      "Goal",
      "Done when",
      "Design and contracts",
      "Implementation steps",
      "Validation",
      "Timings",
      "Verification record",
      "What went differently from the plan, and why",
      "Closeout",
      "Retro",
      "Review",
      "The story so far",
    ]);
  });

  it("is refused as it is, its title not filled in", () => {
    // Act, Assert
    expect(refusal(TEMPLATE)).toBe(
      "the plan isn't the template: its title isn't filled in\nput the plan's title in place of <title>, or give --title",
    );
    expect(refusal(written(["<title>", "   "]))).toContain("its title isn't filled in");
  });
});

describe("a plan template that's broken", () => {
  it("is a template with no headings, which is broken, so it throws", () => {
    // Arrange
    const none = planTextSchema.parse("# slice-NNN: <title>\n\nBranch `slice-NNN-<short>`\n");

    // Act, Assert
    expect(() => templateHeadings(none)).toThrow("the plan template has no ## headings");
    expect(() => readPlan({ ...OURS, text: none }, TEMPLATE)).toThrow("no ## headings");
  });
});

describe("a plan read against the template", () => {
  it("reads a plan written before its slice's id is known: no slice, no short name", () => {
    // Act, Assert
    expect(readPlan(OURS, written(TITLED))).toStrictEqual({
      success: true,
      data: { title: "a plan read against the template", slice: null, short: null },
    });
  });

  it("reads a plan slice start filled in: its slice and short name, from both lines", () => {
    // Arrange
    const filled = written(TITLED, [/slice-NNN/gu, "slice-003a"], ["<short>", "plan-read-here"]);

    // Act, Assert
    expect(readPlan(OURS, filled)).toStrictEqual({
      success: true,
      data: {
        title: "a plan read against the template",
        slice: "slice-003a",
        short: "plan-read-here",
      },
    });
  });

  it("reads windows line endings, and ### headings and fenced ## lines as the plan's own", () => {
    // Arrange
    const own = written(TITLED, [
      "## Goal\n",
      "## Goal\n\n### 1. Its own\n\n```text\n## not a heading\n```\n",
    ]);

    // Act, Assert
    expect(readPlan(OURS, own).success).toBe(true);

    // Arrange
    const crlf = planTextSchema.parse(written(TITLED).replaceAll("\n", "\r\n"));

    // Act, Assert
    expect(readPlan(OURS, crlf).success).toBe(true);
  });
});

describe("a plan refused by the template", () => {
  it("refuses a section missing, renamed, moved, or added", () => {
    // Arrange
    const why = "the plan isn't the template: its headings aren't the template's: ";

    // Act, Assert
    expect(refusal(written(TITLED, ["## The story so far", "The story so far"]))).toBe(
      `${why}"## The story so far" is missing${HEADINGS}`,
    );
    expect(refusal(written(TITLED, ["## Interview\n", "## Questions\n"]))).toBe(
      `${why}"## Interview" is expected where it has "## Questions"${HEADINGS}`,
    );
    expect(
      refusal(written(TITLED, ["## Goal", "## Timings"], ["## Timings\n\nThe", "## Goal\n\nThe"])),
    ).toBe(`${why}"## Goal" is expected where it has "## Timings"${HEADINGS}`);
    expect(refusal(written(TITLED, [/$/u, "\n## Ideas\n"]))).toBe(
      `${why}"## Ideas" comes after the template's last heading${HEADINGS}`,
    );
  });

  it("refuses a first line that isn't the title line, or names no slice", () => {
    // Act, Assert
    expect(refusal(written(["# slice-NNN: <title>", "# A plan"]))).toBe(
      `the plan isn't the template: its first line isn't "# slice-NNN: <title>"${FROM_TEMPLATE}`,
    );
    expect(refusal(written(["slice-NNN: <title>", "slice-12: a plan"]))).toBe(
      `the plan isn't the template: its title line names slice-12, which is neither slice-NNN nor a slice id${SLICE_ID}`,
    );
  });
});

describe("a plan refused for its title line or its branch line", () => {
  it("refuses a branch line missing, naming no slice, or with a short name that isn't one", () => {
    // Act, Assert
    expect(refusal(written(TITLED, ["Branch `slice-NNN-<short>`", "On `slice-NNN-<short>`"]))).toBe(
      `the plan isn't the template: the line after its title doesn't begin "Branch \`slice-NNN-<short>\`"${FROM_TEMPLATE}`,
    );
    expect(refusal(written(TITLED, ["Branch `slice-NNN", "Branch `slice-9"]))).toBe(
      `the plan isn't the template: its branch line names slice-9, which is neither slice-NNN nor a slice id${SLICE_ID}`,
    );
    expect(refusal(written(TITLED, ["<short>", "Plan_Read"]))).toBe(
      "the plan isn't the template: its branch line's short name, Plan_Read, isn't lowercase words joined by hyphens\nwrite it so (plan-the-start), or leave it <short> and give --short",
    );
  });

  it("refuses a title line and a branch line that name different slices", () => {
    // Act, Assert
    expect(refusal(written(TITLED, ["# slice-NNN", "# slice-003"]))).toBe(
      "the plan isn't the template: its title line names slice-003 and its branch line slice-NNN\nname the same slice in both, or leave both slice-NNN",
    );
    expect(refusal(written(TITLED, ["slice-NNN-<short>", "slice-004-a-plan"]))).toBe(
      "the plan isn't the template: its title line names slice-NNN and its branch line slice-004\nname the same slice in both, or leave both slice-NNN",
    );
  });
});
