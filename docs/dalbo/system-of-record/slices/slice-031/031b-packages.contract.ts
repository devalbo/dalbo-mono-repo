import type { FileText, Pid } from "../adapters/ports.ts";
import type { PagePath, PageRow } from "../pages/paths.ts";
import type { PageMade } from "../commits/checkpoint.contract.ts";
import type { OldRow, Rewrite } from "./migrating/rewrite.ts";

/**
 * slice-031b's contract as code: every package, what each may depend on, and what a store is given in place of
 * what it reached for. Types and data alone. What each does, and the cases, are in `031b-packages.contract.md`.
 */

/**
 * Every package: `folder` where it is, `uses` every `workspace:` one in its `dependencies`, `node` whether its `src/`
 * may use `node:*`. In `devDependencies` one is allowed, `dalbo-vitest-preset`. The check reads each package.json, and
 * the lint's rules, against it. In `packages/limits`, once built.
 */
export const PACKAGE_RULES = {
  "dalbo-brands": { folder: "packages/brands", uses: [], node: false },
  "dalbo-limits": { folder: "packages/limits", uses: ["dalbo-brands"], node: false },
  "dalbo-vitest-preset": { folder: "packages/vitest-preset", uses: ["dalbo-brands"], node: true },
  "dalbo-facts": { folder: "packages/facts", uses: ["dalbo-brands"], node: false },
  "dalbo-store-sqlite": {
    folder: "packages/store-sqlite",
    uses: ["dalbo-brands", "dalbo-facts"],
    node: true,
  },
  "dalbo-store-json": {
    folder: "packages/store-json",
    uses: ["dalbo-brands", "dalbo-facts"],
    node: false,
  },
  "dalbo-store-evolu": {
    folder: "packages/store-evolu",
    uses: ["dalbo-brands", "dalbo-facts"],
    node: true,
  },
  dalbo: {
    folder: "packages/dalbo",
    uses: [
      "dalbo-brands",
      "dalbo-facts",
      "dalbo-store-sqlite",
      "dalbo-store-json",
      "dalbo-store-evolu",
    ],
    node: true,
  },
  /** The stores' tests together, with no `src/`. No row uses it. */
  "dalbo-store-tests": {
    folder: "packages/store-tests",
    uses: [
      "dalbo",
      "dalbo-brands",
      "dalbo-facts",
      "dalbo-store-sqlite",
      "dalbo-store-json",
      "dalbo-store-evolu",
    ],
    node: true,
  },
} as const;

/** `dalbo-facts`: whether a process still runs, in place of `Processes["running"]`. */
export type Running = (pid: Pid) => Promise<boolean>;

/** What some rows, read once, say of the pages. */
export interface PagesRead {
  /** A page's text; null for a path that's no page, or one no row puts there. */
  readonly textOf: (page: PagePath) => FileText | null;
  /** Every page the rows make, by path in byte order, each text the same as `textOf`'s (slice-033b). */
  readonly made: () => readonly PageMade[];
}

/**
 * `dalbo-store-json`: the pages, given to the store by `dalbo`. All pure. The store decides when a page is written and
 * keeps the stale list; which pages there are, and what each says, is the maker's.
 */
export interface PagesOfRows {
  /** The pages `rows` touch, `held` every row the store has, to name by. */
  readonly touched: (rows: readonly PageRow[], held: readonly PageRow[]) => readonly PagePath[];
  /** The rows read once, for as many pages as are asked for: a write calls it once, however many it touches. */
  readonly of: (rows: readonly PageRow[]) => PagesRead;
  /** Whether dalbo may write there, given what the file holds now; null, no file. */
  readonly mayWrite: (page: PagePath, present: FileText | null) => boolean;
  /** Whether `sliksPages` turns this page off. */
  readonly flagged: (page: PagePath) => boolean;
}

/** `dalbo-store-json`: the one flag it reads; `WorkspaceConfig`'s `featureFlags` is one. */
export type PageFlags = () => Promise<{ readonly sliksPages: boolean }>;

/** `dalbo-store-json`: its old rows' rewrite, given by `facts migrate`, who runs it bound in already. */
export interface OldRowsRewriter {
  /** Why a row can't be read, as this dalbo's or an older one's; null when it can. */
  readonly whyNot: (row: OldRow) => string | null;
  readonly rewrite: (rows: readonly OldRow[]) => Promise<Rewrite>;
}

// `StillCurrent` is slice-033b's, in `checkpoint.contract.ts` till then; it goes to `dalbo-store-json` as it is.

/** `dalbo-store-sqlite`: SQLite's own error, from under drizzle's; any other as it is. All it throws or rejects goes through it. */
export type SqliteReason = (thrown: unknown) => unknown;
