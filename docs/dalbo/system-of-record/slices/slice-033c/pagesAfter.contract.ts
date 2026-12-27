import { defaultBranded, type Inferred } from "dalbo-brands";
import { type FactId, factIdSchema, type LockHold } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-033c, what the JSON store adds: its pages are written once the store's lock has been let go. By cl-albo1, 2026-12-27, since working
 * them out was four fifths of a hold (cl-rv1/727). In `packages/store-json/src/pages/`. SQLite and Evolu have no pages, so none of it.
 */

/** Beside `dalbo-store.lock`, in the store's folder, and had in the same way: whoever writes pages has it, one at a time. */
export const PAGES_LOCK = "dalbo-pages.lock";

/**
 * A hold of the pages' lock. **Every writer of a page is given one,** so a page written without it doesn't compile. **It's taken before the store's.** One asked
 * for by a dalbo that has the store's is thrown, `PagesAfterStore`, or two would wait for each other: types can't hold that (cl-rp1/703#6).
 */
export interface PagesHold {
  readonly of: typeof PAGES_LOCK;
}
export type HoldingPages = <R>(body: (pages: PagesHold) => Promise<R>) => Promise<R>;
export class PagesAfterStore extends Error {}
/** Its name in the timings and in `usage --locks`, apart from the store's. */
export const PAGES_LOCK_NAME = "pages";

/**
 * What a write leaves to be done, a file of its own in `store/pages-to-write/`: its rows' ids, and no page's name, since
 * finding which pages they touch takes 0.1 to 0.3 s. Written and synced under the store's lock before the facts are, as the stale pages' names
 * are now. **Written beside itself, `<its name>.part`, and renamed,** so half of one is never under its name; a `.part` found with the store's lock in hand is a stopped write's,
 * whose facts were never kept, and is taken away (cl-vk7/612#1). **None for rows of kinds that are on no page.** A file each, so taking one away changes nobody else's and needs no lock of the store.
 */
export const LEFT_FOLDER = "pages-to-write";
/**
 * `every` is also what a file that can't be read, or isn't of this shape, is taken as: it's never passed over, and it goes with the rest.
 *
 * `every` is a migration's that rewrites rows, left before it does, since it may give them new ids: every page is rendered (cl-rp1/704#11). One
 * line on stderr says so before it begins, since it's slow.
 */
export const leftToPageSchema = z.strictObject({
  rows: z.union([z.array(factIdSchema).min(1), z.literal("every")]),
});
export type LeftToPage = Inferred<typeof leftToPageSchema>;
/** Its name, made afresh for each write by `crypto.randomUUID`, and never from its rows: a row kept again has the same id (cl-rp1/704#10). */
export const leftFileSchema = defaultBranded(
  "LeftFile",
  z.string().regex(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.json$/u),
).schema();
export type LeftFile = Inferred<typeof leftFileSchema>;

/** What's read under the store's lock, for an instant: 15 ms for 27 MB of logs. Every write is over then, so each file's rows are all there or, undone or stopped, not at all. */
export interface ReadForPages<Texts> {
  readonly logs: Texts;
  readonly left: ReadonlyMap<LeftFile, LeftToPage>;
}
/** The store still this dalbo's, a stopped write's journal replayed, then the reading. */
export type ReadsForPages<Texts> = (
  pages: PagesHold,
  store: LockHold,
) => Promise<ReadForPages<Texts>>;

/** The rows to find pages by: those left that are in the logs. One that isn't was undone or never written, and its file goes with the rest. `every`, where a file says so. */
export type RowsToPage = (
  left: ReadForPages<unknown>["left"],
  inLogs: ReadonlySet<FactId>,
) => readonly FactId[] | "every";

/**
 * A write's last part, once it has let the store go, and before its command ends:
 *
 * 1. Is its own file still there? If not, somebody else has written its pages, and it's done.
 * 2. The pages' lock, waited for as the store's is; then the same look again.
 * 3. The store's, for `ReadsForPages`, and let go.
 * 4. Every page anyone's rows left, and every one in `pages-stale.jsonl`, worked out and written, with no lock of the store. **One that can't be, made or
 *    written, is that page's fault alone:** it's named in `pages-stale.jsonl`, and the others are written (cl-vk7/612#2).
 * 5. The files it read taken away, by name. One refused, or kept by hand, is named in `pages-stale.jsonl`, which only a `PagesHold` changes.
 *
 * **From the moment the facts are kept nothing refuses the command,** whatever fails in these: it's `left-for-the-next`, its file left, and one line on stderr.
 * **A write under a hold it was given stops at its file;** whoever took the hold does these once it has let go. A checkpoint does 3 to 5 with both in hand, and then stages.
 *
 * **So an older page is never written last:** whoever writes read the logs after they had the pages' lock, so after everyone who wrote before.
 * And of ten at once, the first does its own, and the second the other nine's.
 */
export type PagesCameTo =
  | "written"
  /** Its file is gone: written, or refused by the page's file and named in `pages-stale.jsonl`, which whoever did it has said. */
  | "seen-to-by-another"
  /** What stops all of it: a lock not had within the wait, the store moved on, or the logs not read. The facts are kept, the command ends as it would have, and the file is there for whoever is next. */
  | "left-for-the-next";
export type WritesPages = (own: LeftFile) => Promise<PagesCameTo>;
