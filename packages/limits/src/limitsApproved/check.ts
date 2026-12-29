import {
  ABOVE_ROWS,
  approvalGivenSchema,
  counted,
  countsInOrder,
  defaultBranded,
  shownWords,
} from "dalbo-brands";
import type { Inferred, ShownWords } from "dalbo-brands";
import { z } from "zod";
import { LIMIT_NAMES, LIMITS, limitNameSchema } from "#src/limitsApproved/limits.ts";
import type { LimitName, Most, Overrides } from "#src/limitsApproved/limits.ts";
import { failing, passing, repoPathSchema } from "#src/report.ts";
import type { CheckReport, RepoPath } from "#src/report.ts";

/**
 * limits-approved (slice-017, Design 4), from bfg-mono-repo's tooling packages/limitsCheck.ts at
 * 7ce6e0d: a package's own value for one of the style guide's limits, in its package.json's
 * `"limits"`, stricter than the style guide's passes on its own; a looser one must be in
 * limits.approved.json, at that value, with devalbo's words: a row above it fails until it's lowered
 * to it (slice-023h), and one no package loosens to any more until it's removed.
 */

export const LIST_FILE = repoPathSchema.parse("limits.approved.json");

/** A package's name, as its package.json gives it. */
export const packageNameSchema = defaultBranded("PackageName", z.string().min(1)).schema();
export type PackageName = Inferred<typeof packageNameSchema>;

/** One approved loosening: the package, the limit, the most it may be, and devalbo's words. */
const rowSchema = z.strictObject({
  package: packageNameSchema,
  limit: limitNameSchema,
  most: counted(
    "the most an approved row lets a package loosen a limit to",
    z.number().int().positive(),
  ),
  approvedBy: approvalGivenSchema,
});
export type LimitRow = Inferred<typeof rowSchema>;

/**
 * Each package's limit listed once (amended at the landing, cl-ops1 msg 126): the check reads the
 * first row for one, so a loose row listed first could hide a tight one after it; the list is
 * refused whole, naming both.
 */
const listedOnce = (rows: readonly LimitRow[], context: z.RefinementCtx): void => {
  const first = new Map<ShownWords, LimitRow>();
  for (const [at, row] of rows.entries()) {
    const key = shownWords(`${row.package}'s ${row.limit}`);
    const was = first.get(key);
    if (was === undefined) {
      first.set(key, row);
    } else {
      context.addIssue({
        code: "custom",
        path: [at],
        message: `${key} is listed twice, at ${String(was.most)} and at ${String(row.most)}: each package's limit once`,
      });
    }
  }
};

export const listSchema = z.strictObject({
  ...ABOVE_ROWS,
  rows: z.array(rowSchema).superRefine(listedOnce),
});

/** A package's own limits, as its package.json gives them. */
export interface OwnLimits {
  readonly name: PackageName;
  readonly folder: RepoPath;
  readonly overrides: Overrides;
}

/** One override looser than the style guide's: whose, which limit, and to what. */
interface Loosened {
  readonly name: PackageName;
  readonly folder: RepoPath;
  readonly limit: LimitName;
  readonly most: Most;
}

/** Every override in `packages` looser than the style guide's. */
const loosenedIn = (packages: readonly OwnLimits[]): readonly Loosened[] =>
  packages.flatMap(({ name, folder, overrides }) =>
    LIMIT_NAMES.flatMap((limit) => {
      const most = overrides[limit]?.most;
      return most !== undefined && most > LIMITS[limit] ? [{ name, folder, limit, most }] : [];
    }),
  );

/** What the check says of one loosening against `rows`, if it refuses it. */
const loosenedLines = (each: Loosened, rows: readonly LimitRow[]): readonly ShownWords[] => {
  const row = rows.find(({ package: pkg, limit }) => pkg === each.name && limit === each.limit);
  const at = `${each.folder}: ${each.limit} at ${String(each.most)}`;
  if (row === undefined) {
    return [
      shownWords(
        `✗ ${at}, looser than the style guide's ${String(LIMITS[each.limit])}, with no row in ${LIST_FILE}: devalbo approves a looser limit`,
      ),
    ];
  }
  if (each.most === row.most) return [];
  return [
    shownWords(
      each.most > row.most
        ? `✗ ${at}, past the ${String(row.most)} its row in ${LIST_FILE} approves`
        : `✗ ${at}, below the ${String(row.most)} its row in ${LIST_FILE} approves: lower its row to ${String(each.most)}, so it's kept`,
    ),
  ];
};

/** The rows no package loosens to any more, each said. */
const staleLines = (
  loosened: readonly Loosened[],
  rows: readonly LimitRow[],
): readonly ShownWords[] =>
  rows
    .filter(
      ({ package: pkg, limit }) =>
        !loosened.some((each) => each.name === pkg && each.limit === limit),
    )
    .map(({ package: pkg, limit, most }) =>
      shownWords(
        `✗ ${LIST_FILE} approves ${pkg}'s ${limit} at ${String(most)}, which it no longer loosens: remove its row`,
      ),
    );

/** Every package's own limits against the approved rows. */
export const limitsReport = (
  packages: readonly OwnLimits[],
  rows: readonly LimitRow[],
): CheckReport => {
  const loosened = loosenedIn(packages);
  const lines = [
    ...loosened.flatMap((each) => loosenedLines(each, rows)),
    ...staleLines(loosened, rows),
  ];
  const counts = countsInOrder(
    loosened.map(({ folder, limit, most }) => ({
      of: limit,
      in: folder,
      many: most,
      needsApproval: true,
    })),
  );
  const own = packages.filter(({ overrides }) => Object.keys(overrides).length > 0).length;
  return lines.length === 0
    ? passing(
        shownWords(
          `limits-approved ✓: ${String(packages.length)} packages, ${String(own)} with limits of their own, ${String(loosened.length)} looser and each approved`,
        ),
        counts,
      )
    : failing([...lines, shownWords(`limits-approved ✗: ${String(lines.length)} refused`)], counts);
};
