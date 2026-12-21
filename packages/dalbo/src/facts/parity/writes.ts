import { CommitFailed } from "../commitFailed.ts";
import { StoreUnreadable } from "../json/jsonRead.ts";
import type { JsonStore, JsonWritten } from "../json/jsonStore.ts";
import { JournalLeft } from "../json/jsonWrite.ts";
import type { LockHold } from "../json/lockHeld.ts";
import { StoreLocked } from "../json/storeLocked.ts";
import { FlagsInvalid } from "../../workspace/workspaceConfig.ts";
import { ValueUnknown } from "../kinds/lists.ts";
import { LabelRefused } from "../../sliks/labelRules.ts";
import type { FactId, FactSchemas } from "../schema.ts";
import type { SqliteStore } from "../sqliteStore.ts";
import { type FactStore, type Written, writtenOf } from "../store.ts";
import { StoreWriteError } from "../storeWriteError.ts";
import type { HeldStore } from "../storeWhere.ts";
import { JSONL_FS } from "../storeWhere.ts";

/**
 * A write through two or three stores at once (slice-003a3, Design 5 and chosen 1): in what order,
 * what a refusal undoes, and which stores hold the facts when one can't be undone.
 */

/**
 * The stores `DevParityStore` holds, the two or three its config's `parity` entry names
 * (slice-003a3, Design 5), null for one it doesn't: SQLite; Evolu, as its own open gives it, written
 * to the author's own database (slice-030); the JSON store.
 */
export interface ParityParts<S extends FactSchemas<S>> {
  /** SQLite, which holds its write open while the others write (`writeHeld`). */
  readonly sqlite: SqliteStore<S> | null;
  readonly evolu: FactStore<S> | null;
  /** The JSON store, whose lock every write takes first (slice-003a3, chosen 1). */
  readonly json: JsonStore<S> | null;
}

/**
 * Said as it is, whichever store found it: a word off the repo's list, a label its rules refuse, a
 * log's line gone bad, the folder's lock held past the wait, or the feature flags not readable.
 */
const saidAsItIs = (thrown: unknown): boolean =>
  thrown instanceof ValueUnknown ||
  thrown instanceof LabelRefused ||
  thrown instanceof StoreUnreadable ||
  thrown instanceof StoreLocked ||
  thrown instanceof FlagsInvalid;

/** What the JSON store threw, as the stores' refusal: held by it only when its own undo failed. */
const jsonRefusal = (thrown: unknown): unknown =>
  saidAsItIs(thrown)
    ? thrown
    : new StoreWriteError(JSONL_FS, thrown, thrown instanceof JournalLeft ? [JSONL_FS] : []);

/**
 * What was thrown under SQLite's hold, as the stores say it: a word off the repo's list as it is,
 * the writer's to put right, before any store was asked (slice-003a2a, V3); another store's refusal
 * as it is (SQLite's write undone); SQLite's COMMIT failing after the others stored, held by them,
 * so copying completes it; anything else SQLite's, nothing held (slice-003a1, implementation,
 * chosen 3).
 */
const heldError = (thrown: unknown, storedIn: readonly HeldStore[]): unknown => {
  if (saidAsItIs(thrown)) return thrown;
  if (thrown instanceof CommitFailed) {
    return new StoreWriteError("sqlite", thrown.cause, storedIn);
  }
  return thrown instanceof StoreWriteError ? thrown : new StoreWriteError("sqlite", thrown);
};

/** A write or a keep, as each store takes it. */
interface Taking<S extends FactSchemas<S>> {
  /** What's given, to count what was held already. */
  readonly given: readonly unknown[];
  readonly sqlite: (store: SqliteStore<S>, then: () => Promise<void>) => Promise<Written>;
  readonly json: (store: JsonStore<S>, hold: LockHold) => Promise<JsonWritten>;
  readonly evolu: (store: FactStore<S>) => Promise<Written>;
}

/** The JSON store's write undone, if it made one: the stores left holding it, none unless that fails. */
const leftIn = async (inJson: JsonWritten | null): Promise<readonly HeldStore[]> => {
  try {
    await inJson?.undo();
    return [];
  } catch {
    return [JSONL_FS];
  }
};

/**
 * The JSON store's write, then the author's Evolu's, giving the ids either added. Evolu refusing
 * undoes the JSON store's, under the same hold; that undo failing too leaves the JSON store
 * holding them (slice-003a3, chosen 1).
 */
const othersTake = async (
  json: (() => Promise<JsonWritten>) | null,
  evolu: (() => Promise<Written>) | null,
): Promise<{ readonly ids: readonly FactId[]; readonly inJson: JsonWritten | null }> => {
  const inJson =
    (await json?.().catch((thrown: unknown) => {
      throw jsonRefusal(thrown);
    })) ?? null;
  const inEvolu = await evolu?.().catch(async (thrown: unknown) => {
    throw new StoreWriteError("evolu", thrown, await leftIn(inJson));
  });
  return { ids: [inJson, inEvolu].flatMap((written) => [...(written?.ids ?? [])]), inJson };
};

/** No JSON store, so no pages. */
const NO_PAGES = (): Promise<void> => Promise.resolve();

/**
 * A write through every store, in order (slice-003a3, chosen 1): the JSON store's lock taken, so
 * never after SQLite's; SQLite's write opened and held; the JSON store's; Evolu's; SQLite's COMMIT;
 * then the JSON store's pages (Design 7).
 * `stored` is told once the others have it.
 */
const takenBy =
  <S extends FactSchemas<S>>({ sqlite, evolu, json }: ParityParts<S>) =>
  (taking: Taking<S>, stored: () => void): Promise<Written> => {
    const through = async (inJson: (() => Promise<JsonWritten>) | null): Promise<Written> => {
      let ids: readonly FactId[] = [];
      let pages = NO_PAGES;
      const others = async (): Promise<void> => {
        const took = await othersTake(inJson, evolu === null ? null : () => taking.evolu(evolu));
        ids = took.ids;
        if (took.inJson !== null) pages = took.inJson.pages;
        stored();
      };
      // The pages once every store has the facts, SQLite's committed: never for a write undone.
      const done = sqlite === null ? (await others(), null) : await taking.sqlite(sqlite, others);
      await pages();
      return done ?? writtenOf(taking.given, ids);
    };
    return json === null
      ? through(null)
      : json.locking((hold) => through(() => taking.json(json, hold)));
  };

/**
 * The writes of the stores together, and `exclusive`: what a command's write goes through. Whether
 * one in the running exclusive body reached the others is kept, for that body's COMMIT to say: one
 * body at a time, a command opening one store.
 */
export const writesOf = <S extends FactSchemas<S>>(
  parts: ParityParts<S>,
): Pick<FactStore<S>, "write" | "keep" | "exclusive"> => {
  const { sqlite, evolu, json } = parts;
  const others: readonly HeldStore[] = [
    ...(json === null ? [] : [JSONL_FS]),
    ...(evolu === null ? [] : ["evolu" as const]),
  ];
  let inBody: readonly HeldStore[] = [];
  const through = takenBy(parts);
  const taken = async (taking: Taking<S>): Promise<Written> => {
    let storedIn: readonly HeldStore[] = [];
    try {
      return await through(taking, () => {
        storedIn = others;
        inBody = others;
      });
    } catch (thrown) {
      throw heldError(thrown, storedIn);
    }
  };
  return {
    write: (facts) =>
      taken({
        given: facts,
        sqlite: (store, then) => store.writeHeld(facts, then),
        json: (store, hold) => store.writeHeld(facts, hold),
        evolu: (store) => store.write(facts),
      }),
    keep: (rows) =>
      taken({
        given: rows,
        sqlite: (store, then) => store.keepHeld(rows, then),
        json: (store, hold) => store.keepHeld(rows, hold),
        evolu: (store) => store.keep(rows),
      }),
    exclusive: async (body) => {
      inBody = [];
      const inSqlite = () => (sqlite === null ? body() : sqlite.exclusive(body));
      try {
        return await (json === null ? inSqlite() : json.exclusive(inSqlite));
      } catch (thrown) {
        throw thrown instanceof CommitFailed ? heldError(thrown, inBody) : thrown;
      }
    },
  };
};
