import { z } from "zod";
import {
  type LintList,
  lintListSchema,
  type LintNow,
  type LintSite,
  lintSiteSchema,
} from "#src/codeSmells/lintRatchet/lintRatchet.contract.ts";
import type { Approval } from "#src/counts/held/listsHeld.contract.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";
import type { configPrintedSchema } from "#src/codeSmells/lintRatchet/measured.ts";

/** Finds, a list and what's measured, of one package, `packages/p`, for the tests of lint-counts. */

type Row = z.input<typeof lintListSchema>["rows"][number];
/** What's measured otherwise than `MEASURED` has it, as JSON. */
type Over = z.input<typeof configPrintedSchema>;

/** Three design rules, one counted by a smell. */
const MEASURED = {
  designRules: {
    "eslint/max-params": [{ max: 3 }],
    "import/no-cycle": null,
    "flow/as-const": null,
  },
  countedBySmell: { "flow/as-const": "as-const" },
  leftOut: ["archive"],
};

/** A row as a test writes it: its rule, its count, and who approved it where it rose. */
type Listed = readonly [rule: Row["rule"], most: Row["most"], approvedBy?: Approval];

export const listOf = (rows: readonly Listed[], over: Over = "{}"): LintList =>
  lintListSchema.parse({
    approvedBy: [APPROVAL],
    measured: { ...MEASURED, ...z.looseObject({}).parse(JSON.parse(over)) },
    rows: rows.map(([rule, most, approvedBy]) => ({
      rule,
      package: "packages/p",
      part: "src",
      most,
      ...(approvedBy === undefined ? {} : { approvedBy }),
    })),
  });

export const measuredOf = (over: Over = "{}"): LintNow["measured"] => listOf([], over).measured;

/** What there is now: `MEASURED`, and the rules the check has as errors. */
export const nowWith = (errors: readonly Row["rule"][], over: Over = "{}"): LintNow => ({
  measured: measuredOf(over),
  errors: listOf(errors.map((rule): Listed => [rule, 1])).rows.map(({ rule }) => rule),
});

export const find = (
  rule: Row["rule"],
  line: LintSite["line"],
  part: LintSite["part"] = "src",
): LintSite =>
  lintSiteSchema.parse({ rule, package: "packages/p", part, file: "packages/p/src/a.ts", line });
