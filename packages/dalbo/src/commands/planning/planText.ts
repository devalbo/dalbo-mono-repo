import { lineBreak, type Message, message, value } from "@optique/core/message";
import { defaultBranded, type Inferred } from "dalbo-brands";
import type { FilePath, PlanSource } from "dalbo-facts";
import { z } from "zod";
import { optionNamed } from "#src/catalog/said.ts";
import { type CommandResult, failed } from "#src/commands/result.ts";

/** A plan's text, its `##` headings, and how it's refused where it isn't the template's (`planFile.ts`). */

/** A plan file's text, as it was read: the template, or a plan written from it. */
export const planTextSchema = defaultBranded("PlanText", z.string()).schema();
export type PlanText = Inferred<typeof planTextSchema>;

/** One line of a plan, as it is, without its line ending. */
const planLineSchema = defaultBranded("PlanLine", z.string()).schema();
type PlanLine = Inferred<typeof planLineSchema>;

/** A `##` heading's words (`Why this slice`). */
export const planHeadingSchema = defaultBranded("PlanHeading", z.string().min(1)).schema();
export type PlanHeading = Inferred<typeof planHeadingSchema>;

/** What a pattern's named group matched, as the text it is. */
export const matchedSchema = defaultBranded("PlanMatched", z.string()).schema();

const HEADING = /^## (?<heading>.+)$/u;

const headingMatchSchema = z.strictObject({ heading: matchedSchema });
const FENCE = /^\s*```/u;

export const linesOf = (text: PlanText): readonly PlanLine[] =>
  text.split(/\r?\n/u).map((line) => planLineSchema.parse(line));

/** The `##` headings, in order, outside fenced blocks. */
export const headingsOf = (lines: readonly PlanLine[]): readonly PlanHeading[] => {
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

/** A template a plan's read against: the repo's own, or the one dalbo ships (slice-078). */
export interface PlanTemplate {
  readonly text: PlanText;
  /** Where it is, for a refusal to point at. */
  readonly at: FilePath;
  /** What a plan drafted from it is recorded as from. */
  readonly source: PlanSource;
}

/** What to do about most refusals: write the plan from the template, or have dalbo draft it. */
export const fromTemplate = ({ at }: PlanTemplate): Message =>
  message`write it from ${value(at)}, or give ${optionNamed("title")} for dalbo to draft it`;

/** A plan refused as not the template's: why, then what to do (Design 13). */
export const invalid = <T>(why: Message, todo: Message): CommandResult<T> =>
  failed("PLAN_INVALID", message`the plan isn't the template: ${why}${lineBreak()}${todo}`);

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
export const headingsDiffer = (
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
