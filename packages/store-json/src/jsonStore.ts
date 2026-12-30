import {
  DEFAULT_LISTS,
  type RepoLists,
  type FactSchemas,
  type Agent,
  type Written,
  type LockHold,
  type JsonRoot,
} from "dalbo-facts";
import { looksIn, readingsIn } from "./jsonLook.ts";
import { type Opened, lockedParts, openedOf, rowsNow } from "#src/keeping/opened.ts";
import type { JsonPlace, JsonPorts } from "#src/keeping/storeGiven.ts";
import { bothLocks, thenPages } from "#src/pages/letGo.ts";
import { writesPages } from "#src/pages/pagesAfter.ts";
import { pagesAfterPorts, type StorePages, storePagesOf } from "#src/pages/storePages.ts";
import type { WriteUndoingStore } from "dalbo-store-interface";
import { JSON_SAYS } from "#src/writing/failedWhere.ts";
import { heldWritesOf } from "#src/writing/heldWrites.ts";

/**
 * The JSON store (slice-003a3): each fact a line of JSON in a log under its root's `store/`,
 * readable without dalbo, committed by whoever keeps the folder, never by the store (Design 1).
 * Every write and replay under the store folder's lock, or the hold it was given (chosen 2); a
 * write all or none by its journal (Design 3).
 */

export interface JsonStore<S extends FactSchemas<S>> extends WriteUndoingStore<S>, StorePages {
  /** The folder its `store/` and its pages are in. */
  readonly root: JsonRoot;
}

/** A write as the port has it, its undo left out. */
const plain = async (write: Promise<Written>): Promise<Written> => {
  const { written, skipped, ids } = await write;
  return { written, skipped, ids };
};

/** Its two locks, and what's done with them had. */
interface Locks {
  readonly locks: ReturnType<typeof bothLocks>;
  readonly parts: ReturnType<typeof lockedParts>;
}

/** Its pages, and what writes them once a write has let the store go. */
const pagesOver = <S extends FactSchemas<S>>(
  opened: Opened<S>,
  { locks, parts: { current } }: Locks,
) => {
  const { files, left, ports } = opened;
  const after = pagesAfterPorts(ports, files, {
    current,
    holdingPages: locks.holdingPages,
    rows: () => rowsNow(opened),
  });
  const lettingGo = thenPages({
    ...locks,
    left,
    said: ports.said,
    writes: (own, said) => writesPages({ ...after, said }, files, own),
  });
  const pages = storePagesOf(after, files, (body) =>
    locks.holdingPages((holding) => locks.locking(() => body(holding))),
  );
  return { lettingGo, pages };
};

/** All it does but list its rows, over its two locks. */
const storeOver = <S extends FactSchemas<S>>(
  opened: Opened<S>,
  had: Locks,
): Omit<JsonStore<S>, "list" | "everyRowOf"> => {
  const { locks, parts } = had;
  const { lettingGo, pages } = pagesOver(opened, had);
  const locking: JsonStore<S>["locking"] = (body) => lettingGo(() => locks.locking(body));
  const { writeHeld, keepHeld } = heldWritesOf(opened);
  return {
    batches: "all-or-none",
    ...JSON_SAYS,
    root: opened.place.root,
    writeHeld,
    keepHeld,
    locking,
    write: (facts) => plain(locking((hold) => writeHeld(facts, hold))),
    keep: (rows) => plain(locking((hold) => keepHeld(rows, hold))),
    ...readingsIn(opened, { halfWritten: parts.halfWritten, locked: locks.locking }),
    exclusive: (body) => lettingGo(() => locks.exclusive(body)),
    ...pages,
    [Symbol.asyncDispose]: () => Promise.resolve(),
  };
};

/**
 * The JSON store at `place`. Given `held`, its writes use that hold and never take the lock;
 * without, each takes it, and `exclusive`'s body's writes use `exclusive`'s. A journal found as
 * it opens is replayed, under the lock; looked for without it, since a writer may finish meanwhile.
 */
export const openJsonStore = async <S extends FactSchemas<S>>(
  schemas: S,
  place: JsonPlace,
  ports: JsonPorts,
  author: Agent,
  held: LockHold | null,
  lists: RepoLists = DEFAULT_LISTS,
): Promise<JsonStore<S>> => {
  const opened = openedOf({ schemas, place, ports, author, lists });
  const locks = bothLocks({ ...ports, folder: place.lockFolder, held });
  const parts = lockedParts(opened, locks);
  const { replayed, ...asked } = looksIn(opened, parts);
  const store = storeOver(opened, { locks, parts });
  await replayed();
  return { ...store, ...asked };
};
