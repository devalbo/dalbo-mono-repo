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
import { placedBy } from "#src/reading/logFolders.ts";
import type { LogsRead } from "#src/reading/logsNeeded.contract.ts";
import type { StillCurrent } from "dalbo-store-interface";

/** The JSON store as one reading of its logs found it, and the one reading a hold makes (slice-033c). */

/** Rows read already, asked by kind. */
const lookIn = <S extends FactSchemas<S>>(
  schemas: S,
  { rows }: Pick<StoreRead, "rows">,
): Look<S> => {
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

/** A look at some kinds, from the logs that may hold them (slice-070a). */
const looking =
  <S extends FactSchemas<S>>(schemas: S, holding: LogsRead["holding"]) =>
  async (kinds: readonly FactType<S>[]): Promise<Look<S>> => {
    const rows = await holding(kinds.map((kind) => placedBy(schemas, kind)));
    return lookIn(schemas, { rows });
  };

/** The logs as they are while a hold lasts: read at its first need, and again after a write or an undo. */
export interface UnderHold {
  /** The store asked whether it's still this dalbo's: once a hold. */
  readonly current: (hold: LockHold) => Promise<void>;
  /** A stopped write's journal finished. */
  readonly settled: (hold: LockHold) => Promise<void>;
  /** Every log, once that's done. */
  readonly read: (hold: LockHold) => Promise<StoreRead>;
  /** What was read isn't so any more. */
  readonly drop: () => void;
}

/**
 * What a hold needs once: whoever asks while it's being made waits for the same one, since a command's kinds are all asked for at once
 * (cl-rp1/744#1). One that failed is forgotten, and made again for the next to ask.
 */
const onceAHold = <R>(making: (hold: LockHold) => Promise<R>) => {
  const kept = new Map<LockHold, Promise<R>>();
  return {
    of: (hold: LockHold): Promise<R> => {
      const already = kept.get(hold);
      if (already !== undefined) return already;
      const made = making(hold);
      kept.clear();
      kept.set(hold, made);
      made.catch(() => kept.get(hold) === made && kept.delete(hold));
      return made;
    },
    drop: () => {
      kept.clear();
    },
  };
};

/** What comes before a hold's reading: a stopped write's journal replayed, and the store asked whether it's still this dalbo's. */
interface BeforeReading {
  readonly replayed: () => Promise<void>;
  readonly stillCurrent: StillCurrent;
}

/** `replayed` first, so a stopped write's rows are among them: missed, a number would be given twice (cl-vk7/588). */
export const underHoldOf = (
  readAll: ReadAll,
  { replayed, stillCurrent }: BeforeReading,
): UnderHold => {
  const settling = onceAHold(replayed);
  const reading = onceAHold(async (hold) => {
    await settling.of(hold);
    return readAll();
  });
  const asking = onceAHold(stillCurrent);
  return {
    current: asking.of,
    settled: settling.of,
    read: reading.of,
    drop: () => {
      settling.drop();
      reading.drop();
    },
  };
};

/** What a store is read by: its kinds, the logs that may hold some of them, and a hold's one reading of every log. */
interface ReadBy<S extends FactSchemas<S>> extends Pick<LogsRead, "holding"> {
  readonly schemas: S;
  readonly underHold: UnderHold;
}

/** What only the store can say: whether a journal is there, and its lock. */
interface Asked {
  readonly halfWritten: () => Promise<boolean>;
  readonly locked: <R>(body: (hold: LockHold) => Promise<R>) => Promise<R>;
}

/** Its kinds read together, and what's been added, asked under the lock (slice-033c, Designs 3 and 4). */
export const readingsIn = <S extends FactSchemas<S>>(
  { schemas, holding, underHold }: ReadBy<S>,
  { halfWritten, locked }: Asked,
): Readings<S> => {
  const lookAt = looking(schemas, holding);
  return {
    readTogether: (kinds) =>
      readTogetherOver<S>({
        look: () => lookAt(kinds),
        halfWritten,
        underTheLock: (body) =>
          locked(async (hold) => {
            await underHold.current(hold);
            await underHold.settled(hold);
            const look = await lookAt(kinds);
            return body(look);
          }),
      })(kinds),
    addedSince: (kind, known) =>
      locked(async (hold) => {
        await underHold.current(hold);
        const read = await underHold.read(hold);
        return addedSinceIn(lookIn(schemas, read))(kind, known);
      }),
    writeUnderWayEnds: () => locked(() => Promise.resolve()),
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

/** Its rows read as they are now, by the reading it's given: a stopped write's journal, where there is one, replayed first. */
export const looksIn = <S extends FactSchemas<S>>(
  { schemas, holding }: Pick<ReadBy<S>, "schemas" | "holding">,
  { halfWritten, replay }: Journal,
): Looks<S> => {
  const replayed = async (): Promise<void> => {
    const there = await halfWritten();
    if (there) await replay();
  };
  const lookAt = looking(schemas, holding);
  const looked = async (kind: FactType<S>) => {
    await replayed();
    return lookAt([kind]);
  };
  return {
    replayed,
    list: async (type) => {
      const look = await looked(type);
      return look.list(type);
    },
    everyRowOf: async (kind, ids) => {
      const look = await looked(kind);
      return look.rowsOf(kind, ids);
    },
  };
};
