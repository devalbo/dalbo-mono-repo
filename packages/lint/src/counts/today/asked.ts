import { parseArgs } from "node:util";
import { type Inferred, shownWords } from "dalbo-brands";
import { folderPathSchema } from "dalbo-limits";
import { z } from "zod";
import type { Argv } from "#src/codeSmells/asked.ts";
import { approvalSchema, listFileSchema } from "#src/counts/held/listsHeld.contract.ts";
import { HELD } from "#src/counts/held/reading.ts";
import { word } from "#src/counts/listRows.ts";

/** What `pnpm lists:today` is asked (slice-047d, Design 7): every list lowered; or one raised too, by an approval given whole. */

export const TODAY_USAGE = shownWords(
  'usage: pnpm lists:today [--raise <list> --approver <name> --at <when, as 2026-12-29T14:05:00.000Z> --asked "<what>" --words "<theirs>"]',
);

/** A list by its file's name, with `.approved.json` or without. */
const listSchema = word
  .transform((name) => `${name.replace(/\.approved\.json$/u, "")}.approved.json`)
  .pipe(listFileSchema)
  .refine((file) => HELD.some(({ list }) => list === file));

const askedSchema = z.object({
  values: z.union([
    z.strictObject({}).transform(() => null),
    z
      .strictObject({ raise: listSchema, ...approvalSchema.shape })
      .transform(({ raise, ...approval }) => ({ list: raise, approval })),
  ]),
  root: z
    .array(folderPathSchema)
    .max(1)
    .transform(([root]) => root ?? folderPathSchema.parse(".")),
});
/** `values`, null where nothing's to be raised. */
export type Asked = Inferred<typeof askedSchema>;

const TEXT: Readonly<Record<"type", "string">> = { type: "string" };
export const todayAsked = (argv: Argv): Asked | null => {
  const { values, positionals } = parseArgs({
    args: [...argv],
    options: { raise: TEXT, approver: TEXT, at: TEXT, asked: TEXT, words: TEXT },
    allowPositionals: true,
    strict: false,
  });
  return askedSchema.safeParse({ values: { ...values }, root: positionals }).data ?? null;
};
