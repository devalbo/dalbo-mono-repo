import { message, value } from "@optique/core/message";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { type SliceId, sliceIdSchema } from "dalbo-facts";
import { z } from "zod";
import { optionNamed } from "#src/catalog/said.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import {
  invalid,
  matchedSchema,
  type PlanTemplate,
  type PlanText,
  fromTemplate,
} from "#src/commands/planning/planText.ts";

/** A plan's first two lines: its title, and its branch, each naming the plan's slice (`planFile.ts`). */

/** The template's placeholders, which `slice start` fills in (and `<title>`, which the writer does). */
export const SLICE_UNFILLED = "slice-NNN";
const SHORT_UNFILLED = "<short>";
const TITLE_UNFILLED = "<title>";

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

type Matched = Inferred<typeof matchedSchema>;

/** The plan's first line, matched on its whole text. */
const TITLE_LINE = /^# (?<slice>slice-[^:\s]+): (?<title>[^\r\n]*)/u;
/** The title line, any blank lines, then the branch line's beginning. */
const BRANCH_LINE =
  /^[^\r\n]*\r?\n(?:[ \t]*\r?\n)*Branch `(?<slice>slice-[^-`\s]+)-(?<short>[^`\s]+)`/u;

/** What each pattern's named groups matched. */
const titleMatchSchema = z.strictObject({ slice: matchedSchema, title: matchedSchema });
const branchMatchSchema = z.strictObject({ slice: matchedSchema, short: matchedSchema });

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

/** The title line: the slice it names and its title, filled in. */
export const readTitle = (
  template: PlanTemplate,
  plan: PlanText,
): CommandResult<{ readonly slice: SliceId | null; readonly title: PlanTitle }> => {
  const matched = TITLE_LINE.exec(plan);
  if (matched === null) {
    return invalid(
      message`its first line isn't "${value(`# ${SLICE_UNFILLED}: <title>`)}"`,
      fromTemplate(template),
    );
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
        message`put the plan's title in place of ${value("<title>")}, or give ${optionNamed("title")}`,
      );
};

/** Half filled in (slice-002a1's plan, Design 11): the slice named, its short name not. */
const halfFilled = (slice: SliceId): ReturnType<typeof readBranch> =>
  invalid(
    message`its branch line names ${value(slice)} but still says ${value(SHORT_UNFILLED)}: it's half filled in`,
    message`leave it ${value(`${SLICE_UNFILLED}-${SHORT_UNFILLED}`)}, for slice start to fill in, or fill in both`,
  );

/** The branch line, the first after the title that isn't blank: the slice and short name it names. */
export const readBranch = (
  template: PlanTemplate,
  plan: PlanText,
): CommandResult<{ readonly slice: SliceId | null; readonly short: ShortName | null }> => {
  const matched = BRANCH_LINE.exec(plan);
  if (matched === null) {
    return invalid(
      message`the line after its title doesn't begin "${value(`Branch \`${SLICE_UNFILLED}-${SHORT_UNFILLED}\``)}"`,
      fromTemplate(template),
    );
  }
  const parts = branchMatchSchema.parse(matched.groups);
  const slice = sliceNamed(parts.slice, "branch line");
  if (!slice.success) {
    return slice;
  }
  if (parts.short === SHORT_UNFILLED) {
    return slice.data === null ? succeeded({ slice: null, short: null }) : halfFilled(slice.data);
  }
  const short = shortNameSchema.safeParse(parts.short);
  return short.success
    ? succeeded({ slice: slice.data, short: short.data })
    : invalid(
        message`its branch line's short name, ${value(parts.short)}, isn't lowercase words joined by hyphens`,
        message`write it so (${value("plan-the-start")}), or leave it ${value(SHORT_UNFILLED)} and give ${optionNamed("short")}`,
      );
};

/**
 * The short name a plan's title gives: its first three words, lowercased, joined with hyphens
 * (slice-002's plan, Interview 4: "ok, let's try it"); null when it has none to give.
 */
export const shortFromTitle = (title: PlanTitle): ShortName | null => {
  const words = title.toLowerCase().match(/[a-z0-9]+/gu) ?? [];
  return words.length === 0 ? null : shortNameSchema.parse(words.slice(0, 3).join("-"));
};
