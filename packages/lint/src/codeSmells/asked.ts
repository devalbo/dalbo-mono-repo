import { parseArgs } from "node:util";
import { type Inferred, nonEmptyFreeText, type ShownWords, shownWords } from "dalbo-brands";
import { folderPathSchema } from "dalbo-limits";
import { z } from "zod";

/** What's asked of a list that only goes down, the same of each: judged, brought to today's counts, or raised with words (slice-023a). */

/** How the program of one is run. */
export const usageOf = (program: "codeSmells.ts" | "lintRatchet.ts"): ShownWords =>
  shownWords(
    `usage: node packages/lint/bin/${program} [--today [[--raise] --approved-by "<who, when, in their words>"]] [<root>] [--json]`,
  );

/** A program's words, as it was given them. */
export type Argv = readonly ReturnType<ShownWords["trim"]>[];

const askedSchema = z
  .object({
    values: z.object({
      today: z.boolean().default(false),
      raise: z.boolean().default(false),
      "approved-by": nonEmptyFreeText("who approved it, when, in their words").optional(),
    }),
    positionals: z.array(folderPathSchema).max(1),
  })
  .refine(({ values }) => values.today || (!values.raise && values["approved-by"] === undefined))
  .refine(({ values }) => !values.raise || values["approved-by"] !== undefined)
  .transform(({ values, positionals }) => ({
    today: values.today,
    raise: values.raise,
    approvedBy: values["approved-by"] ?? null,
    root: positionals[0] ?? folderPathSchema.parse("."),
  }));
export type Asked = Inferred<typeof askedSchema>;

export const askedOf = (argv: Argv): Asked | null => {
  const { values, positionals } = parseArgs({
    args: [...argv],
    options: {
      today: { type: "boolean" },
      raise: { type: "boolean" },
      "approved-by": { type: "string" },
    },
    allowPositionals: true,
    strict: false,
  });
  const known = Object.keys(values).every((name) =>
    ["today", "raise", "approved-by"].includes(name),
  );
  return known ? (askedSchema.safeParse({ values, positionals }).data ?? null) : null;
};
