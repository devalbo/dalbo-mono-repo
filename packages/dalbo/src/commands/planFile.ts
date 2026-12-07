import { lineBreak, type Message, message, optionName, value } from "@optique/core/message";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type BranchName, type SliceId, sliceIdSchema } from "../facts/sliceSchema.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";

/**
 * A plan file read against the plan template, `docs/dalbo/plans/TEMPLATE.md` (slice-002's plan,
 * Design §1; Interview 3, amended). A file is the template when its `##` headings are the
 * template's, in order, none added, renamed or taken out, each bare or with one note in brackets
 * at its end; its title is filled in when it isn't `<title>`.
 * Its first line is `# slice-NNN: <title>` and its branch line ``Branch `slice-NNN-<short>` ``: a
 * plan is written before its slice's id is known, so it says `slice-NNN` and `<short>` until
 * `slice start` fills them in, and once it has, both lines name the same slice.
 * The line after the branch line begins `Affects:`, naming what the slice changes.
 *
 * The headings are read from the template itself, never kept here, so the template is the one
 * place they're written. A `##` inside a fenced block (```) is the block's text, not a heading.
 */

/** The template's placeholders, which `slice start` fills in (and `<title>`, which the writer does). */
const SLICE_UNFILLED = "slice-NNN";
const SHORT_UNFILLED = "<short>";
const TITLE_UNFILLED = "<title>";

/** A plan file's text, as it was read: the template, or a plan written from it. */
export const planTextSchema = defaultBranded("PlanText", z.string()).schema();
export type PlanText = Inferred<typeof planTextSchema>;

/** One line of a plan, as it is, without its line ending. */
const planLineSchema = defaultBranded("PlanLine", z.string()).schema();
type PlanLine = Inferred<typeof planLineSchema>;

/** A `##` heading's words (`Why this slice`). */
export const planHeadingSchema = defaultBranded("PlanHeading", z.string().min(1)).schema();
export type PlanHeading = Inferred<typeof planHeadingSchema>;

/** A plan's title, from its first line: what the plan is for, in words. */
export const planTitleSchema = defaultBranded(
  "PlanTitle",
  z
    .string()
    .trim()
    .min(1, "a plan's title has words")
    .refine((title) => title !== TITLE_UNFILLED, "a plan's title is filled in, not <title>"),
).schema();
export type PlanTitle = Inferred<typeof planTitleSchema>;

/**
 * A slice's short name, in its branch's name after its id (`template-start` in
 * `slice-002a-template-start`): lowercase letters and digits, words joined by single hyphens.
 */
export const shortNameSchema = defaultBranded(
  "ShortName",
  z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/u,
      "a short name is lowercase letters and digits, its words joined by single hyphens",
    ),
).schema();
export type ShortName = Inferred<typeof shortNameSchema>;

/** What a pattern's named group matched, as the text it is. */
const matchedSchema = defaultBranded("PlanMatched", z.string()).schema();
type Matched = Inferred<typeof matchedSchema>;

/** The plan's first line, matched on its whole text. */
const TITLE_LINE = /^# (?<slice>slice-[^:\s]+): (?<title>[^\r\n]*)/u;
/** The title line, any blank lines, then the branch line's beginning. */
/**
 * The Affects line, the first after the branch line that isn't blank (slice-002a2, step 5): what
 * the slice changes, lowest layer first. Its words are the plan's own, or still the template's.
 */
const AFFECTS_LINE = /^[^\r\n]*\r?\n(?:[ \t]*\r?\n)*Branch [^\r\n]*\r?\n(?:[ \t]*\r?\n)*Affects: /u;

const BRANCH_LINE =
  /^[^\r\n]*\r?\n(?:[ \t]*\r?\n)*Branch `(?<slice>slice-[^-`\s]+)-(?<short>[^`\s]+)`/u;
const HEADING = /^## (?<heading>.+)$/u;

/** What each pattern's named groups matched. */
const titleMatchSchema = z.strictObject({ slice: matchedSchema, title: matchedSchema });
const branchMatchSchema = z.strictObject({ slice: matchedSchema, short: matchedSchema });
const headingMatchSchema = z.strictObject({ heading: matchedSchema });
const FENCE = /^\s*```/u;

/** A plan as read: its title, and the slice and short name it names, null while unfilled. */
export interface PlanRead {
  readonly title: PlanTitle;
  readonly slice: SliceId | null;
  readonly short: ShortName | null;
}

const linesOf = (text: PlanText): readonly PlanLine[] =>
  text.split(/\r?\n/u).map((line) => planLineSchema.parse(line));

/** The `##` headings, in order, outside fenced blocks. */
const headingsOf = (lines: readonly PlanLine[]): readonly PlanHeading[] => {
  let fenced = false;
  return lines.flatMap((line) => {
    if (FENCE.test(line)) {
      fenced = !fenced;
      return [];
    }
    const matched = fenced ? null : HEADING.exec(line);
    return matched === null
      ? []
      : [planHeadingSchema.parse(headingMatchSchema.parse(matched.groups).heading.trim())];
  });
};

/**
 * The template's headings, in order, as every plan has to have them. A template with none is
 * broken, which is a fault in the repo and not in a plan, so it throws.
 */
export const templateHeadings = (template: PlanText): readonly PlanHeading[] => {
  const headings = headingsOf(linesOf(template));
  if (headings.length === 0) {
    throw new Error("the plan template has no ## headings");
  }
  return headings;
};

/** Where the template is, for a refusal to point at. */
const TEMPLATE_AT = "docs/dalbo/plans/TEMPLATE.md";

/** What to do about most refusals: write the plan from the template, or have dalbo draft it. */
const FROM_TEMPLATE = message`write it from ${value(TEMPLATE_AT)}, or give ${optionName("--title")} for dalbo to draft it`;

/** A plan refused as not the template's: why, then what to do (Design 13). */
const invalid = <T>(why: Message, todo: Message = FROM_TEMPLATE): CommandResult<T> =>
  failed("PLAN_INVALID", message`the plan isn't the template: ${why}${lineBreak()}${todo}`);

/** The slice a line names: null while it says `slice-NNN`, or a failure when it's no slice id. */
const sliceNamed = (
  matched: Matched,
  line: "title line" | "branch line",
): CommandResult<SliceId | null> => {
  if (matched === SLICE_UNFILLED) {
    return succeeded(null);
  }
  const id = sliceIdSchema.safeParse(matched);
  return id.success
    ? succeeded(id.data)
    : invalid(
        message`its ${line} names ${value(matched)}, which is neither ${value(SLICE_UNFILLED)} nor a slice id`,
        message`leave it ${value(SLICE_UNFILLED)}, for slice start to fill in, or give the slice's id`,
      );
};

/**
 * Whether a plan's heading is the template's: the same words, or the same words and then one note
 * in brackets at its end (slice-002's plan, Interview 3, amended 2026-12-06: "## Interview" and
 * "## Interview (devalbo's answers, 2026-12-06)" both count). A note has words and no brackets of
 * its own, so two notes, or a note before more of the heading, don't.
 */
const headingMatches = (template: PlanHeading, found: PlanHeading): boolean => {
  if (found === template) {
    return true;
  }
  const opening = `${template} (`;
  if (!found.startsWith(opening) || !found.endsWith(")")) {
    return false;
  }
  return /^[^()]*\S[^()]*$/u.test(found.slice(opening.length, -1));
};

/** Where a plan's headings first part from the template's, or null where they don't. */
const headingsDiffer = (
  expected: readonly PlanHeading[],
  found: readonly PlanHeading[],
): Message | null => {
  for (const [index, heading] of expected.entries()) {
    const instead = found[index];
    if (instead === undefined) {
      return message`"${value(`## ${heading}`)}" is missing`;
    }
    if (!headingMatches(heading, instead)) {
      return message`"${value(`## ${heading}`)}" is expected where it has "${value(`## ${instead}`)}"`;
    }
  }
  const extra = found[expected.length];
  return extra === undefined
    ? null
    : message`"${value(`## ${extra}`)}" comes after the template's last heading`;
};

/** The title line: the slice it names and its title, filled in. */
const readTitle = (
  plan: PlanText,
): CommandResult<{ readonly slice: SliceId | null; readonly title: PlanTitle }> => {
  const matched = TITLE_LINE.exec(plan);
  if (matched === null) {
    return invalid(message`its first line isn't "${value(`# ${SLICE_UNFILLED}: <title>`)}"`);
  }
  const parts = titleMatchSchema.parse(matched.groups);
  const slice = sliceNamed(parts.slice, "title line");
  if (!slice.success) {
    return slice;
  }
  const title = planTitleSchema.safeParse(parts.title);
  return title.success
    ? succeeded({ slice: slice.data, title: title.data })
    : invalid(
        message`its title isn't filled in`,
        message`put the plan's title in place of ${value("<title>")}, or give ${optionName("--title")}`,
      );
};

/** The branch line, the first after the title that isn't blank: the slice and short name it names. */
const readBranch = (
  plan: PlanText,
): CommandResult<{ readonly slice: SliceId | null; readonly short: ShortName | null }> => {
  const matched = BRANCH_LINE.exec(plan);
  if (matched === null) {
    return invalid(
      message`the line after its title doesn't begin "${value(`Branch \`${SLICE_UNFILLED}-${SHORT_UNFILLED}\``)}"`,
    );
  }
  const parts = branchMatchSchema.parse(matched.groups);
  const slice = sliceNamed(parts.slice, "branch line");
  if (!slice.success) {
    return slice;
  }
  if (parts.short === SHORT_UNFILLED) {
    // Half filled in (slice-002a1's plan, Design 11): the slice named, its short name not.
    return slice.data === null
      ? succeeded({ slice: null, short: null })
      : invalid(
          message`its branch line names ${value(slice.data)} but still says ${value(SHORT_UNFILLED)}: it's half filled in`,
          message`leave it ${value(`${SLICE_UNFILLED}-${SHORT_UNFILLED}`)}, for slice start to fill in, or fill in both`,
        );
  }
  const short = shortNameSchema.safeParse(parts.short);
  return short.success
    ? succeeded({ slice: slice.data, short: short.data })
    : invalid(
        message`its branch line's short name, ${value(parts.short)}, isn't lowercase words joined by hyphens`,
        message`write it so (${value("plan-the-start")}), or leave it ${value(SHORT_UNFILLED)} and give ${optionName("--short")}`,
      );
};

/**
 * Reads `plan` against the template: its headings exactly the template's, its title filled in,
 * and its title line and branch line naming the same slice (or both still `slice-NNN`). Whether
 * that slice is the one being started is for the command that asks.
 */
export const readPlan = (template: PlanText, plan: PlanText): CommandResult<PlanRead> => {
  const differ = headingsDiffer(templateHeadings(template), headingsOf(linesOf(plan)));
  if (differ !== null) {
    return invalid(
      message`its headings aren't the template's: ${differ}`,
      message`every ${value("##")} heading of ${value(TEMPLATE_AT)}, in order, each bare or ending in one note in brackets`,
    );
  }
  const title = readTitle(plan);
  if (!title.success) {
    return title;
  }
  const branch = readBranch(plan);
  if (!branch.success) {
    return branch;
  }
  if (!AFFECTS_LINE.test(plan)) {
    return invalid(
      message`the line after its branch line doesn't begin "${value("Affects:")}"`,
      message`add it: ${value("Affects: <the packages and layers it changes, lowest first>")}`,
    );
  }
  if (title.data.slice !== branch.data.slice) {
    return invalid(
      message`its title line names ${value(title.data.slice ?? SLICE_UNFILLED)} and its branch line ${value(branch.data.slice ?? SLICE_UNFILLED)}`,
      message`name the same slice in both, or leave both ${value(SLICE_UNFILLED)}`,
    );
  }
  return succeeded({ title: title.data.title, slice: title.data.slice, short: branch.data.short });
};

/**
 * A plan with its slice's id and branch filled in (Design §3): `slice-NNN` in its title line, and
 * `slice-NNN-<short>` in its branch line; nowhere else, so the template's own words about them
 * stay as they are. A line already filled in is left as it is.
 */
export const fillPlan = (plan: PlanText, slice: SliceId, branch: BranchName): PlanText =>
  planTextSchema.parse(
    plan
      .replace(/^# slice-NNN:/u, `# ${slice}:`)
      // A branch name holds no `$`, so it can't be read as a replacement pattern.
      .replace(BRANCH_UNFILLED, `$1Branch \`${branch}\``),
  );

/** The branch line, unfilled, after the title line and any blank lines. */
const BRANCH_UNFILLED = /^([^\r\n]*\r?\n(?:[ \t]*\r?\n)*)Branch `slice-NNN-<short>`/u;

/**
 * The short name a plan's title gives: its first three words, lowercased, joined with hyphens
 * (slice-002's plan, Interview 4: "ok, let's try it"); null when it has none to give.
 */
export const shortFromTitle = (title: PlanTitle): ShortName | null => {
  const words = title.toLowerCase().match(/[a-z0-9]+/gu) ?? [];
  return words.length === 0 ? null : shortNameSchema.parse(words.slice(0, 3).join("-"));
};
