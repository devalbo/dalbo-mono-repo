import { message, value } from "@optique/core/message";
import type { BranchName, SliceId } from "dalbo-facts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import {
  type PlanTitle,
  readBranch,
  readTitle,
  type ShortName,
  SLICE_UNFILLED,
} from "#src/commands/planning/planLines.ts";
import {
  headingsDiffer,
  headingsOf,
  invalid,
  linesOf,
  type PlanTemplate,
  type PlanText,
  planTextSchema,
  templateHeadings,
} from "#src/commands/planning/planText.ts";

/**
 * A plan file read against the plan template, the repo's `docs/dalbo/plans/TEMPLATE.md` or, with none, dalbo's own (slice-002's plan,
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

/** The Affects line, next after the branch line (slice-002a2, step 5), its words the plan's own. */
const AFFECTS_LINE = /^[^\r\n]*\r?\n(?:[ \t]*\r?\n)*Branch [^\r\n]*\r?\n(?:[ \t]*\r?\n)*Affects: /u;

/** A plan as read: its title, and the slice and short name it names, null while unfilled. */
export interface PlanRead {
  readonly title: PlanTitle;
  readonly slice: SliceId | null;
  readonly short: ShortName | null;
}

/**
 * Reads `plan` against the template: its headings exactly the template's, its title filled in,
 * and its title line and branch line naming the same slice (or both still `slice-NNN`). Whether
 * that slice is the one being started is for the command that asks.
 */
export const readPlan = (template: PlanTemplate, plan: PlanText): CommandResult<PlanRead> => {
  const differ = headingsDiffer(templateHeadings(template.text), headingsOf(linesOf(plan)));
  if (differ !== null) {
    return invalid(
      message`its headings aren't the template's: ${differ}`,
      message`every ${value("##")} heading of ${value(template.at)}, in order, each bare or ending in one note in brackets`,
    );
  }
  const title = readTitle(template, plan);
  if (!title.success) {
    return title;
  }
  const branch = readBranch(template, plan);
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
