import { codeSmellsListSchema, smellSiteSchema } from "#src/codeSmells/codeSmells.contract.ts";
import type { Smell, SmellSite } from "#src/codeSmells/codeSmells.contract.ts";

/** Sites and lists of one package, `packages/p`, for the tests. */

export const site = (smell: Smell, line: unknown, part: SmellSite["part"] = "src") =>
  smellSiteSchema.parse({ package: "packages/p", part, smell, file: "packages/p/src/a.ts", line });

/** A row as a test writes it: its smell, its count, and who approved it where it rose. */
type Listed = readonly [smell: Smell, most: unknown, approvedBy?: unknown];

export const listOf = (...rows: readonly Listed[]) =>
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
