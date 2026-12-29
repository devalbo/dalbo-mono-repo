import { defaultBranded, type Inferred } from "dalbo-brands";
import type { FactId, FieldValue, FileText } from "dalbo-facts";
import { z } from "zod";

/**
 * What a page says, made from facts alone, whichever store they're from. Moved from `store-json` for slice-062c as it was, but that a row's values are a field's, by cl-albo1, 2026-12-28, to
 * `packages/store-interface/src/`. `dalbo` makes them; a store that keeps them as files is given this, and a command can print one with no such store.
 */

/** A page's path from the root its store keeps them in: `slices.md`, or `slices/<slice>/slice.md`. */
export const pagePathSchema = defaultBranded("PagePath", z.string().min(1)).schema();
export type PagePath = Inferred<typeof pagePathSchema>;

/** A row as a log holds it: its kind, id and author among its fields, each of them flat, as `fieldKindsOf` holds every kind to. */
export type PageRow = Readonly<Record<PropertyKey, FieldValue>>;

/** One the store holds, by its id. */
export interface HeldRow extends PageRow {
  readonly id: FactId;
}

/** A page as its rows make it. */
export interface PageMade {
  readonly page: PagePath;
  readonly text: FileText;
}

/** What some rows, read once, say of the pages. */
export interface PagesRead {
  /** A page's text; null for a path that's no page, or one no row puts there. */
  readonly textOf: (page: PagePath) => FileText | null;
  /** Every page the rows make, by path in byte order, each text the same as `textOf`'s (slice-033b). */
  readonly made: () => readonly PageMade[];
}

/** All pure. */
export interface PagesOfRows {
  /** Whether a row is of a kind that's on any page: a run's is on none, so a write of those alone leaves no page to write. */
  readonly mayTouch: (row: PageRow) => boolean;
  /** Whether a row is of a kind that's on a page `messagePages` turns off: said by the row alone, so it costs nothing to ask. */
  readonly mayTouchFlagged: (row: PageRow) => boolean;
  /** The pages `rows` touch, `held` every row the store has, to name by. */
  readonly touched: (rows: readonly PageRow[], held: readonly PageRow[]) => readonly PagePath[];
  /** The rows read once, for as many pages as are asked for: a write calls it once, however many it touches. */
  readonly of: (rows: readonly PageRow[]) => PagesRead;
  /** Whether dalbo may write there, given what the file holds now; null, no file. */
  readonly mayWrite: (page: PagePath, present: FileText | null) => boolean;
  /** Whether `messagePages` turns this page off. */
  readonly flagged: (page: PagePath) => boolean;
}

/** The one flag the store reads; `WorkspaceConfig`'s `featureFlags` is one. */
export type PageFlags = () => Promise<{ readonly messagePages: boolean }>;
