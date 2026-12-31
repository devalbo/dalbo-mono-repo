import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import type { z } from "zod";
import { filePathSchema, planSourceSchema } from "dalbo-facts";
import { readPlan } from "#src/commands/planning/planFile.ts";
import {
  type PlanTemplate,
  type PlanText,
  planTextSchema,
} from "#src/commands/planning/planText.ts";
import { plainError } from "#tests/helpers/plainError.ts";

/**
 * The plan template (docs/dalbo/plans/TEMPLATE.md), and plans read against it. The template is
 * the real file, so a change to its headings is a change every plan has to follow.
 */

const TEMPLATE = planTextSchema.parse(
  readFileSync(join(import.meta.dirname, "../../../../../../docs/dalbo/plans/TEMPLATE.md"), "utf8"),
);

/** It, as `slice start` reads it in this repo. */
const OURS: PlanTemplate = {
  text: TEMPLATE,
  at: filePathSchema.parse("docs/dalbo/plans/TEMPLATE.md"),
  source: planSourceSchema.parse("docs/dalbo/plans/TEMPLATE.md"),
};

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
const refusal = (plan: PlanText): ReturnType<typeof plainError>["message"] => {
  const read = readPlan(OURS, plan);
  if (read.success) {
    throw new Error("the plan was read, and a refusal was expected");
  }
  expect(read.error.code).toBe("PLAN_INVALID");
  return plainError(read.error).message;
};

const HEADINGS =
  "\nevery ## heading of docs/dalbo/plans/TEMPLATE.md, in order, each bare or ending in one note in brackets";

export { OURS, TEMPLATE, written, TITLED, refusal, HEADINGS, type Text };
