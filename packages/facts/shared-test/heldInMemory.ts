import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { FactId, FactOf, FactSchemas } from "#src/schema.ts";
import { CommitFailed } from "#src/stores/commitFailed.ts";
import type { KeptOf, Written } from "#src/stores/store.ts";
import type { MemoryStore, Row } from "./memoryStore.ts";

/** The store in memory with its writes held and undone, and a COMMIT that can fail. */

/** A memory store whose writes can be held and undone, as the pair and the trio take one: SQLite's shape, and not its type. */
export interface HeldInMemory<S extends FactSchemas<S>> extends MemoryStore<S> {
  readonly writeHeld: (facts: readonly FactOf<S>[], then: () => Promise<void>) => Promise<Written>;
  readonly keepHeld: (rows: readonly KeptOf<S>[], then: () => Promise<void>) => Promise<Written>;
  readonly rewrite: (gone: readonly FactId[], rows: readonly KeptOf<S>[]) => Promise<void>;
}

/** The rows of these ids taken away, as a write undone. */
const undoIn = <S extends FactSchemas<S>>(
  rows: Map<FactId, Row<S>>,
  ids: Iterable<FactId>,
): void => {
  for (const id of ids) {
    rows.delete(id);
  }
};

/**
 * A write or a keep held: undone when what it waits on throws; then its ids added to the running
 * exclusive body's, or, outside one, its COMMIT failed while `failingCommit` says so.
 */
const heldBy =
  <S extends FactSchemas<S>>(
    rows: Map<FactId, Row<S>>,
    body: () => Set<FactId> | null,
    failingCommit: () => boolean,
    failed: (ids: Iterable<FactId>) => CommitFailed,
  ) =>
  async (run: () => Promise<Written>, then: () => Promise<void>): Promise<Written> => {
    const written = await run();
    try {
      await then();
    } catch (error) {
      undoIn(rows, written.ids);
      throw error;
    }
    const inBody = body();
    if (inBody !== null) {
      for (const id of written.ids) {
        inBody.add(id);
      }
    } else if (failingCommit()) {
      throw failed(written.ids);
    }
    return written;
  };

/**
 * A memory store as the pair takes SQLite (slice-003a1, implementation, chosen 2): its held write
 * undone when what it waits on throws. While `failingCommit` says so, its COMMIT fails as a full disk makes
 * it, what it wrote undone and `CommitFailed` thrown: at the end of `exclusive`, after the body,
 * for what the body wrote; outside it, after each held write.
 */
export const heldOver = <S extends FactSchemas<S>>(
  store: MemoryStore<S>,
  rows: Map<FactId, Row<S>>,
  failingCommit: () => boolean = () => false,
): HeldInMemory<S> => {
  const failed = (ids: Iterable<FactId>): CommitFailed => {
    undoIn(rows, ids);
    return new CommitFailed(new Error("disk full"));
  };
  // The ids written in the running exclusive body, for its COMMIT to undo; null outside one.
  let inBody: Set<FactId> | null = null;
  const held = heldBy(rows, () => inBody, failingCommit, failed);
  const writeHeld: HeldInMemory<S>["writeHeld"] = (facts, then) =>
    held(() => store.write(facts), then);
  const keepHeld: HeldInMemory<S>["keepHeld"] = (kept, then) => held(() => store.keep(kept), then);
  return {
    ...store,
    write: (facts) => writeHeld(facts, () => Promise.resolve()),
    writeHeld,
    keep: (kept) => keepHeld(kept, () => Promise.resolve()),
    keepHeld,
    rewrite: async (gone, kept) => {
      undoIn(rows, gone);
      await store.keep(kept);
    },
    exclusive: (body) =>
      store.exclusive(async () => {
        const written = new Set<FactId>();
        inBody = written;
        try {
          const result = await body();
          if (failingCommit()) {
            throw failed(written);
          }
          return result;
        } finally {
          inBody = null;
        }
      }),
  };
};

/** Whether SQLite's COMMIT fails, asked at each: `times` times when that's given, then taken. */
const timesSchema = counted("times a commit fails", z.int().nonnegative());
export const commitFailing = (
  failing: boolean,
  times?: Inferred<typeof timesSchema>,
): (() => boolean) => {
  let asked = 0;
  return () => {
    asked += 1;
    return failing && (times === undefined || asked <= times);
  };
};
