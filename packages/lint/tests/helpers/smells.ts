import { codeSmellsListSchema, smellSiteSchema } from "#src/codeSmells/codeSmells.contract.ts";
import type { CodeSmellsList, Smell, SmellSite } from "#src/codeSmells/codeSmells.contract.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

/** Sites and lists of one package, `packages/p`, for the tests. */

export const site = (smell: Smell, line: Count, part: SmellSite["part"] = "src"): SmellSite =>
  smellSiteSchema.parse({ package: "packages/p", part, smell, file: "packages/p/src/a.ts", line });

/** A row as a test writes it: its smell, its count, and who approved it where it rose. */
type Listed = readonly [smell: Smell, most: Count, approvedBy?: Words];

export const listOf = (...rows: readonly Listed[]): CodeSmellsList =>
  codeSmellsListSchema.parse({
    approvedBy: "devalbo, the day it landed: yes",
    rows: rows.map(([smell, most, approvedBy]) => ({
      package: "packages/p",
      part: "src",
      smell,
      most,
      ...(approvedBy === undefined ? {} : { approvedBy }),
    })),
  });
