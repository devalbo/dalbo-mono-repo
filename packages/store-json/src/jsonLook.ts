import {
  addedSinceIn,
  type FactId,
  type FactSchemas,
  type FactType,
  type LockHold,
  type AskedById,
  type Look,
  parseStored,
  type Readings,
  readTogetherOver,
} from "dalbo-facts";
import type { ReadAll, StoreRead } from "#src/jsonRead.ts";

/** The JSON store as one reading of its logs found it, and the one reading a hold makes (slice-033c). */

/** Every log read already, asked by kind. */
export const lookIn = <S extends FactSchemas<S>>(schemas: S, { rows }: StoreRead): Look<S> => {
  const storedOf = (kind: FactType<S>) =>
    rows.filter(({ type }) => type === kind).map(({ stored }) => stored);
  return {
    list: (kind) =>
      Promise.resolve(storedOf(kind).map((stored) => parseStored(schemas[kind], stored))),
    idsOf: (kind) => Promise.resolve(new Set(storedOf(kind).map(({ id }) => id))),
    rowsOf: (kind, ids: ReadonlySet<FactId>) =>
      Promise.resolve(
        storedOf(kind)
          .filter(({ id }) => ids.has(id))
          .map((stored) => parseStored(schemas[kind], stored)),
      ),
  };
};

/** The logs as they are while a hold lasts: read at its first need, and again after a write or an undo. */
export interface UnderHold {
  readonly read: (hold: LockHold) => Promise<StoreRead>;
  /** What was read isn't so any more. */
  readonly drop: () => void;
}

/** `replayed` first, so a stopped write's rows are among them: missed, a number would be given twice (cl-vk7/588). */
export const underHoldOf = (readAll: ReadAll, replayed: () => Promise<void>): UnderHold => {
  const kept: { readonly of: LockHold; readonly read: StoreRead }[] = [];
  return {
    read: async (hold) => {
      const already = kept.find(({ of }) => of === hold);
      if (already !== undefined) return already.read;
      await replayed();
      const read = await readAll();
      kept.splice(0, kept.length, { of: hold, read });
      return read;
    },
    drop: () => {
      kept.length = 0;
    },
  };
};

/** What a store is read by: its kinds, every log now, and a hold's one reading. */
interface ReadBy<S extends FactSchemas<S>> {
  readonly schemas: S;
  readonly readAll: ReadAll;
  readonly underHold: UnderHold;
}

/** What only the store can say: whether a journal is there, and its lock, had with the store still current. */
interface Asked {
  readonly halfWritten: () => Promise<boolean>;
  readonly locked: <R>(body: (hold: LockHold) => Promise<R>) => Promise<R>;
}

/** Its kinds read together, and what's been added, asked under the lock (slice-033c, Designs 3 and 4). */
export const readingsIn = <S extends FactSchemas<S>>(
  { schemas, readAll, underHold }: ReadBy<S>,
  { halfWritten, locked }: Asked,
): Readings<S> => {
  const underTheLock = <R>(body: (look: Look<S>) => Promise<R>): Promise<R> =>
    locked(async (hold) => {
      const read = await underHold.read(hold);
      return body(lookIn(schemas, read));
    });
  return {
    readTogether: readTogetherOver({
      look: async () => {
        const read = await readAll();
        return lookIn(schemas, read);
      },
      halfWritten,
      underTheLock,
    }),
    addedSince: (kind, known) => underTheLock((look) => addedSinceIn(look)(kind, known)),
  };
};

/** A stopped write's journal: whether one's there, and how it's replayed. */
interface Journal extends Pick<Asked, "halfWritten"> {
  readonly replay: () => Promise<void>;
}

/** Its rows as they are now, and what's done of a journal before they're read. */
interface Looks<S extends FactSchemas<S>> extends Pick<Look<S>, "list">, AskedById<S> {
  readonly replayed: () => Promise<void>;
}

/** Its rows read as they are now: a stopped write's journal, where there is one, replayed first. */
export const looksIn = <S extends FactSchemas<S>>(
  { schemas, readAll }: Pick<ReadBy<S>, "schemas" | "readAll">,
  { halfWritten, replay }: Journal,
): Looks<S> => {
  const replayed = async (): Promise<void> => {
    const there = await halfWritten();
    if (there) await replay();
  };
  const looked = async () => {
    await replayed();
    const read = await readAll();
    return lookIn(schemas, read);
  };
  return {
    replayed,
    list: async (type) => {
      const look = await looked();
      return look.list(type);
    },
    everyRowOf: async (kind, ids) => {
      const look = await looked();
      return look.rowsOf(kind, ids);
    },
  };
};
