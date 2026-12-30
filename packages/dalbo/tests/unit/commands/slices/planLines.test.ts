import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { fillPlan, readPlan } from "#src/commands/planning/planFile.ts";
import { planTitleSchema, shortFromTitle } from "#src/commands/planning/planLines.ts";
import { branchNameSchema, sliceIdSchema } from "dalbo-facts";
import {
  TEMPLATE,
  type Text,
  written,
  TITLED,
  refusal,
  HEADINGS,
} from "#tests/unit/commands/slices/plansWritten.ts";

/** The refusal for a plan whose `## Interview` heading says `found` instead. */
const interviewAs = (found: Text) =>
  shownWords(
    `the plan isn't the template: its headings aren't the template's: "## Interview" is expected where it has "## ${found}"${HEADINGS}`,
  );

describe("the Affects line (slice-002a2, step 5)", () => {
  it("reads a plan whose Affects line is the template's still, or its own", () => {
    // Act, Assert
    expect(readPlan(TEMPLATE, written(TITLED)).success).toBe(true);

    // Arrange
    const own = written(TITLED, [
      /^Affects: .*$/mu,
      "Affects: `packages/dalbo`: facts, then commands",
    ]);

    // Act, Assert
    expect(readPlan(TEMPLATE, own).success).toBe(true);
  });

  it("refuses a plan with no Affects line after its branch line", () => {
    // Arrange
    const AFFECTS = /^Affects: .*\n\n/mu;

    // Act, Assert
    expect(refusal(written(TITLED, [AFFECTS, ""]))).toBe(
      "the plan isn't the template: the line after its branch line doesn't begin \"Affects:\"\nadd it: Affects: <the packages and layers it changes, lowest first>",
    );
    expect(refusal(written(TITLED, [/^Affects: /mu, "Touches: "]))).toContain(
      'doesn\'t begin "Affects:"',
    );
  });
});

describe("a branch line half filled in", () => {
  it("is refused: its slice named, its short name not (Design 11)", () => {
    // Act, Assert
    expect(refusal(written(TITLED, [/slice-NNN/gu, "slice-004"]))).toBe(
      "the plan isn't the template: its branch line names slice-004 but still says <short>: it's half filled in\nleave it slice-NNN-<short>, for slice start to fill in, or fill in both",
    );
  });
});

describe("a heading's note", () => {
  it("reads a heading with one note in brackets at its end as the template's", () => {
    // Arrange
    const noted = written(
      TITLED,
      ["## Interview\n", "## Interview (devalbo's answers, 2026-12-06)\n"],
      ["## Closeout\n", "## Closeout (filled in when the slice ends, landed or not)\n"],
    );

    // Act, Assert
    expect(readPlan(TEMPLATE, noted).success).toBe(true);
  });

  it("refuses a note that isn't one, at the heading's end: mid-heading, two, empty, or renamed", () => {
    // Act, Assert
    for (const found of [
      "Interview (devalbo's) answers",
      "Interview (devalbo's answers) (2026-12-06)",
      "Interview ( )",
      "Interview ((nested))",
      "Interviews (devalbo's answers)",
      "Interview(devalbo's answers)",
    ]) {
      expect(refusal(written(TITLED, ["## Interview\n", `## ${found}\n`]))).toBe(
        interviewAs(found),
      );
    }
  });
});

const title = (raw: z.input<typeof planTitleSchema>) => planTitleSchema.parse(raw);

describe("a plan filled in by slice start", () => {
  const SLICE = sliceIdSchema.parse("slice-003");
  const BRANCH = branchNameSchema.parse("slice-003-a-plan-read");

  it("fills its title line and branch line, and nowhere else", () => {
    // Act
    const filled = fillPlan(written(TITLED), SLICE, BRANCH);

    // Assert
    expect(filled.split("\n").slice(0, 3)).toStrictEqual([
      "# slice-003: a plan read against the template",
      "",
      expect.stringMatching(/^Branch `slice-003-a-plan-read`\. Built by/u),
    ]);
    expect(filled).toContain("Leave `slice-NNN` and `<short>` as they are");

    // Act, Assert
    expect(readPlan(TEMPLATE, filled)).toStrictEqual({
      success: true,
      data: { title: "a plan read against the template", slice: SLICE, short: "a-plan-read" },
    });
  });

  it("leaves lines filled in already as they are", () => {
    // Arrange
    const already = written(TITLED, [/slice-NNN/gu, "slice-003"], ["<short>", "a-plan-read"]);

    // Act, Assert
    expect(fillPlan(already, SLICE, BRANCH)).toBe(already);
  });

  it("takes a short name from a title's first three words, or none from a title without words", () => {
    // Act, Assert
    expect(shortFromTitle(title("Plan Template, and Slice Start"))).toBe("plan-template-and");
    expect(shortFromTitle(title("Roles"))).toBe("roles");
    expect(shortFromTitle(title("— !"))).toBeNull();
  });
});

describe("the Done when heading (slice-002a2, step 5)", () => {
  it("is expected after Goal, so a plan without it is refused", () => {
    // Act, Assert
    expect(refusal(written(TITLED, ["## Done when\n", ""]))).toContain(
      '"## Done when" is expected where it has "## Design and contracts"',
    );
  });
});

describe("the Retro heading (slice-002a2, step 5)", () => {
  it("is expected after Closeout, so a plan written before it is refused", () => {
    // Act, Assert
    expect(refusal(written(TITLED, ["## Retro\n", ""]))).toContain(
      '"## Retro" is expected where it has "## Review"',
    );
  });
});
