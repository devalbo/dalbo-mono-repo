import type { FactId, FactSchemas, FactType, StoredOf } from "dalbo-facts";

/**
 * slice-033c, what the combined store adds: `DevParityStore`'s own, in `packages/dalbo/src/facts/parity/`. By cl-albo1, 2026-12-27. **It
 * isn't a normal store** (devalbo, 2026-12-27: "the combined store is not a "normal" form of store"), so none of this is on `FactStore`. It has
 * that interface's two calls, over its stores', and no command can tell it from one.
 */

/**
 * One of its stores' rows of these ids, each with its author, every one it has of an id. Where the first look finds a gap, `missing` or
 * `neither`, **every store is asked for the ids in question,** the ones that had them too, and `gapsIn` judges those few rows as it judges
 * whole lists. First with no lock; then, for what's still a gap, under it. Nothing is listed whole under the lock.
 *
 * An id in no store any more was a write undone: no gap, and **taken out of what was read before `before` is given it.** What was read is the
 * first store's; a row it hasn't, and every other has by then, isn't added, and comes by `AddedSince` with the rest of its write.
 */
export type RowsOf<S extends FactSchemas<S>> = <T extends FactType<S>>(
  kind: T,
  ids: ReadonlySet<FactId>,
) => Promise<readonly StoredOf<S, T>[]>;

/**
 * Which of its stores are asked `AddedSince`, and have to agree. Where one says `whole` and another `added`, that kind is read whole from each asked, and those
 * are what's compared, so a row gone from one alone is still a gap that's said.
 *
 * Evolu is left out only where both the others are there: a write reaches the JSON store before it.
 */
export const ASKED_UNDER_THE_LOCK = {
  "sqlite, jsonl-fs, evolu": ["sqlite", "jsonl-fs"],
  "sqlite, jsonl-fs": ["sqlite", "jsonl-fs"],
  "sqlite, evolu": ["sqlite", "evolu"],
  "jsonl-fs, evolu": ["jsonl-fs", "evolu"],
} as const;
