import { ABOVE_ROWS, approvalGivenSchema, counted, countsInOrder, shownWords } from "dalbo-brands";
import type { Inferred, ShownWords } from "dalbo-brands";
import { z } from "zod";
import { LIMITS } from "#src/limitsApproved/limits.ts";
import type { Most } from "#src/limitsApproved/limits.ts";
import { failing, passing, repoPathSchema } from "#src/report.ts";
import type { CheckReport, RepoPath } from "#src/report.ts";
import type { Entries, FolderSize } from "./sizes.ts";

/**
 * folder-sizes' list (slice-017, Design 3), from bfg-mono-repo's tooling folderSizes/check.ts at
 * 7ce6e0d: folder-sizes.approved.json, each folder past the limit when the check came in, at the
 * entries it held then (devalbo, 2026-12-15: "Ratchet, as bfg (Recommended)"). A listed folder may
 * shrink, never grow, and a shrink is kept: below its row, it fails until the row is lowered to it
 * (amended at the landing, devalbo: "Yes, in slice-017 now"); a folder not listed may never pass the
 * limit; and a listed folder back within it, or gone, fails until its row is removed, so the list
 * only ever gets shorter and lower.
 */

export const LIST_FILE = repoPathSchema.parse("folder-sizes.approved.json");

/** The style guide's rule, as each refusal names it. */
const RULE = "the style guide's 12 entries a folder";

const rowSchema = z.strictObject({
  folder: repoPathSchema,
  most: counted("the most entries the folder may hold", z.number().int().positive()),
  approvedBy: approvalGivenSchema.optional(),
});
export type OversizedRow = Inferred<typeof rowSchema>;

/**
 * Each folder listed once (amended at the landing, devalbo: "Fix in 017 first"): the check takes one
 * row a folder, so a second row could hide a tight one behind a loose one; the list is refused
 * whole, naming the folder and both counts, before any folder is counted.
 */
const listedOnce = (rows: readonly OversizedRow[], context: z.RefinementCtx): void => {
  const first = new Map<RepoPath, OversizedRow>();
  for (const [at, row] of rows.entries()) {
    const was = first.get(row.folder);
    if (was === undefined) {
      first.set(row.folder, row);
    } else {
      context.addIssue({
        code: "custom",
        path: [at],
        message: `${row.folder} is listed twice, at ${String(was.most)} and at ${String(row.most)}: each folder once`,
      });
    }
  }
};

export const listSchema = z.strictObject({
  ...ABOVE_ROWS,
  rows: z.array(rowSchema).superRefine(listedOnce),
});

/** Each folder past the limit, measured against its row, and the rows left over. */
interface Measured {
  readonly unlisted: readonly FolderSize[];
  readonly grown: readonly (FolderSize & { readonly listed: Entries })[];
  readonly shrunk: readonly (FolderSize & { readonly listed: Entries })[];
  readonly stale: readonly (OversizedRow & { readonly now: Entries; readonly limit: Most })[];
}

/** The folders past the limit against `rows`. */
const measured = (sizes: readonly FolderSize[], rows: readonly OversizedRow[]): Measured => {
  const now = new Map<RepoPath, FolderSize>(sizes.map((size) => [size.folder, size]));
  const listed = new Map<RepoPath, Entries>(rows.map(({ folder, most }) => [folder, most]));
  const over = sizes.filter(({ entries, limit }) => entries > limit);
  return {
    unlisted: over.filter(({ folder }) => !listed.has(folder)),
    grown: over.flatMap((size) => {
      const was = listed.get(size.folder);
      return was !== undefined && size.entries > was ? [{ ...size, listed: was }] : [];
    }),
    shrunk: over.flatMap((size) => {
      const was = listed.get(size.folder);
      return was !== undefined && size.entries < was ? [{ ...size, listed: was }] : [];
    }),
    stale: rows.flatMap((row) => {
      // A folder that's gone holds none, against the style guide's limit.
      const { entries, limit } = now.get(row.folder) ?? { entries: 0, limit: LIMITS.folderEntries };
      return entries > limit ? [] : [{ ...row, now: entries, limit }];
    }),
  };
};

/** What the check says of each folder it refuses. */
const refusalLines = ({ unlisted, grown, shrunk, stale }: Measured): readonly ShownWords[] =>
  [
    ...unlisted.map(
      ({ folder, entries, limit }) =>
        `✗ ${folder}: ${String(entries)} entries, past ${String(limit)}: group it by subject (${RULE})`,
    ),
    ...grown.map(
      ({ folder, entries, listed }) =>
        `✗ ${folder}: ${String(entries)} entries, grown from the ${String(listed)} ${LIST_FILE} lists: a listed folder may only shrink`,
    ),
    ...shrunk.map(
      ({ folder, entries, listed }) =>
        `✗ ${folder}: ${String(entries)} entries, below the ${String(listed)} ${LIST_FILE} lists: lower its row to ${String(entries)}, so the shrink is kept`,
    ),
    ...stale.map(
      ({ folder, most, now, limit }) =>
        `✗ ${LIST_FILE} lists ${folder} at ${String(most)}, now ${String(now)}: within ${String(limit)}, so remove its row`,
    ),
  ].map((line) => shownWords(line));

/** Each folder past its limit, listed or not, at what it holds. */
const countsPast = (sizes: readonly FolderSize[]) =>
  countsInOrder(
    sizes
      .filter(({ entries, limit }) => entries > limit)
      .map(({ folder, entries }) => ({
        of: "entries",
        in: folder,
        many: entries,
        needsApproval: true,
      })),
  );

/** Every held folder's size against the list. */
export const sizesReport = (
  sizes: readonly FolderSize[],
  rows: readonly OversizedRow[],
): CheckReport => {
  const found = measured(sizes, rows);
  const lines = refusalLines(found);
  const counts = countsPast(sizes);
  const count = `${String(sizes.length)} folder${sizes.length === 1 ? "" : "s"}`;
  return lines.length === 0
    ? passing(
        shownWords(
          `folder-sizes ✓: ${count}, none past its package's limit but the ${String(rows.length)} listed`,
        ),
        counts,
      )
    : failing(
        [
          ...lines,
          shownWords(
            `folder-sizes ✗: ${String(found.unlisted.length)} unlisted, ${String(found.grown.length)} grown, ${String(found.shrunk.length)} shrunk, ${String(found.stale.length)} stale, of ${count}`,
          ),
        ],
        counts,
      );
};
