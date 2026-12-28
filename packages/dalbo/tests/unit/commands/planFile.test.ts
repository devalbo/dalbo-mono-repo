import { readFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  fillPlan,
  type PlanText,
  planTextSchema,
  planTitleSchema,
  readPlan,
  shortFromTitle,
  templateHeadings,
} from "../../../src/commands/planFile.ts";
import { branchNameSchema, sliceIdSchema } from "dalbo-facts";
import { plainError } from "../../helpers/plainError.ts";

/**
 * The plan template (docs/dalbo/plans/TEMPLATE.md), and plans read against it. The template is
 * the real file, so a change to its headings is a change every plan has to follow.
 */

const TEMPLATE = planTextSchema.parse(
  readFileSync(join(import.meta.dirname, "../../../../../docs/dalbo/plans/TEMPLATE.md"), "utf8"),
);

type Text = z.input<typeof planTextSchema>;
/** What's found in the template, and what's put in its place. */
type Change = readonly [from: Text | RegExp, to: Text];

/** The template with each of `changes` made in turn, as a plan written from it. */
const written = (...changes: readonly Change[]): PlanText =>
  planTextSchema.parse(
    changes.reduce<Text>((text, [from, to]) => text.replace(from, to), TEMPLATE),
  );

const TITLED: Change = ["<title>", "a plan read against the template"];

/** The failure's message, for a plan the reader refuses. */
const refusal = (plan: PlanText) => {
  const read = readPlan(TEMPLATE, plan);
  if (read.success) {
    throw new Error("the plan was read, and a refusal was expected");
  }
  expect(read.error.code).toBe("PLAN_INVALID");
  return plainError(read.error).message;
};

/** What each refusal says to do, on the line after why (Design 13). */
const FROM_TEMPLATE =
  "\nwrite it from docs/dalbo/plans/TEMPLATE.md, or give --title for dalbo to draft it";
const HEADINGS =
  "\nevery ## heading of docs/dalbo/plans/TEMPLATE.md, in order, each bare or ending in one note in brackets";
const SLICE_ID = "\nleave it slice-NNN, for slice start to fill in, or give the slice's id";

/** The refusal for a plan whose `## Interview` heading says `found` instead. */
const interviewAs = (found: Text) =>
  shownWords(
    `the plan isn't the template: its headings aren't the template's: "## Interview" is expected where it has "## ${found}"${HEADINGS}`,
  );

describe("the plan template", () => {
  it("has the sections every plan has, bare and in order", () => {
    expect(templateHeadings(TEMPLATE)).toEqual([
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
    expect(refusal(TEMPLATE)).toBe(
      "the plan isn't the template: its title isn't filled in\nput the plan's title in place of <title>, or give --title",
    );
    expect(refusal(written(["<title>", "   "]))).toContain("its title isn't filled in");
  });

  it("is a template with no headings, which is broken, so it throws", () => {
    const none = planTextSchema.parse("# slice-NNN: <title>\n\nBranch `slice-NNN-<short>`\n");
    expect(() => templateHeadings(none)).toThrow("the plan template has no ## headings");
    expect(() => readPlan(none, TEMPLATE)).toThrow("no ## headings");
  });
});

describe("a plan read against the template", () => {
  it("reads a plan written before its slice's id is known: no slice, no short name", () => {
    expect(readPlan(TEMPLATE, written(TITLED))).toEqual({
      success: true,
      data: { title: "a plan read against the template", slice: null, short: null },
    });
  });

  it("reads a plan slice start filled in: its slice and short name, from both lines", () => {
    const filled = written(TITLED, [/slice-NNN/gu, "slice-003a"], ["<short>", "plan-read-here"]);
    expect(readPlan(TEMPLATE, filled)).toEqual({
      success: true,
      data: {
        title: "a plan read against the template",
        slice: "slice-003a",
        short: "plan-read-here",
      },
    });
  });

  it("reads windows line endings, and ### headings and fenced ## lines as the plan's own", () => {
    const own = written(TITLED, [
      "## Goal\n",
      "## Goal\n\n### 1. Its own\n\n```text\n## not a heading\n```\n",
    ]);
    expect(readPlan(TEMPLATE, own).success).toBe(true);
    const crlf = planTextSchema.parse(written(TITLED).replaceAll("\n", "\r\n"));
    expect(readPlan(TEMPLATE, crlf).success).toBe(true);
  });
});

describe("a plan refused by the template", () => {
  it("refuses a section missing, renamed, moved, or added", () => {
    const why = "the plan isn't the template: its headings aren't the template's: ";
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
    expect(refusal(written(["# slice-NNN: <title>", "# A plan"]))).toBe(
      `the plan isn't the template: its first line isn't "# slice-NNN: <title>"${FROM_TEMPLATE}`,
    );
    expect(refusal(written(["slice-NNN: <title>", "slice-12: a plan"]))).toBe(
      `the plan isn't the template: its title line names slice-12, which is neither slice-NNN nor a slice id${SLICE_ID}`,
    );
  });

  it("refuses a branch line missing, naming no slice, or with a short name that isn't one", () => {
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
    expect(refusal(written(TITLED, ["# slice-NNN", "# slice-003"]))).toBe(
      "the plan isn't the template: its title line names slice-003 and its branch line slice-NNN\nname the same slice in both, or leave both slice-NNN",
    );
    expect(refusal(written(TITLED, ["slice-NNN-<short>", "slice-004-a-plan"]))).toBe(
      "the plan isn't the template: its title line names slice-NNN and its branch line slice-004\nname the same slice in both, or leave both slice-NNN",
    );
  });
});

describe("the Affects line (slice-002a2, step 5)", () => {
  it("reads a plan whose Affects line is the template's still, or its own", () => {
    expect(readPlan(TEMPLATE, written(TITLED)).success).toBe(true);
    const own = written(TITLED, [
      /^Affects: .*$/mu,
      "Affects: `packages/dalbo`: facts, then commands",
    ]);
    expect(readPlan(TEMPLATE, own).success).toBe(true);
  });

  it("refuses a plan with no Affects line after its branch line", () => {
    const AFFECTS = /^Affects: .*\n\n/mu;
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
    expect(refusal(written(TITLED, [/slice-NNN/gu, "slice-004"]))).toBe(
      "the plan isn't the template: its branch line names slice-004 but still says <short>: it's half filled in\nleave it slice-NNN-<short>, for slice start to fill in, or fill in both",
    );
  });
});

describe("a heading's note", () => {
  it("reads a heading with one note in brackets at its end as the template's", () => {
    const noted = written(
      TITLED,
      ["## Interview\n", "## Interview (devalbo's answers, 2026-12-06)\n"],
      ["## Closeout\n", "## Closeout (filled in when the slice ends, landed or not)\n"],
    );
    expect(readPlan(TEMPLATE, noted).success).toBe(true);
  });

  it("refuses a note that isn't one, at the heading's end: mid-heading, two, empty, or renamed", () => {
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
    const filled = fillPlan(written(TITLED), SLICE, BRANCH);
    expect(filled.split("\n").slice(0, 3)).toEqual([
      "# slice-003: a plan read against the template",
      "",
      expect.stringMatching(/^Branch `slice-003-a-plan-read`\. Built by/u),
    ]);
    expect(filled).toContain("Leave `slice-NNN` and `<short>` as they are");
    expect(readPlan(TEMPLATE, filled)).toEqual({
      success: true,
      data: { title: "a plan read against the template", slice: SLICE, short: "a-plan-read" },
    });
  });

  it("leaves lines filled in already as they are", () => {
    const already = written(TITLED, [/slice-NNN/gu, "slice-003"], ["<short>", "a-plan-read"]);
    expect(fillPlan(already, SLICE, BRANCH)).toBe(already);
  });

  it("takes a short name from a title's first three words, or none from a title without words", () => {
    expect(shortFromTitle(title("Plan Template, and Slice Start"))).toBe("plan-template-and");
    expect(shortFromTitle(title("Roles"))).toBe("roles");
    expect(shortFromTitle(title("— !"))).toBeNull();
  });
});

describe("the Done when heading (slice-002a2, step 5)", () => {
  it("is expected after Goal, so a plan without it is refused", () => {
    expect(refusal(written(TITLED, ["## Done when\n", ""]))).toContain(
      '"## Done when" is expected where it has "## Design and contracts"',
    );
  });
});

describe("the Retro heading (slice-002a2, step 5)", () => {
  it("is expected after Closeout, so a plan written before it is refused", () => {
    expect(refusal(written(TITLED, ["## Retro\n", ""]))).toContain(
      '"## Retro" is expected where it has "## Review"',
    );
  });
});
