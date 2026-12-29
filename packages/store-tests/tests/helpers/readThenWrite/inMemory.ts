import { vi } from "vitest";
import { type Counts, countOf } from "#tests/helpers/readThenWrite/told.ts";
import type { Agent, DalboFacts, ShortHolds } from "dalbo-facts";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { type JsonStorage, jsonStorageOf, madeUpLeft } from "dalbo-store-json/shared-test";
import type { JsonStore } from "dalbo-store-json";

/** The JSON store over files in memory, where a test can stop a dalbo after any file operation, or meet it at one (slice-033c). */

/** Storage whose rows are on no page. */
export const pageless = (): JsonStorage =>
  jsonStorageOf({
    pages: {
      mayTouch: () => false,
      mayTouchFlagged: () => false,
      touched: () => [],
      of: () => ({ textOf: () => null, made: () => [] }),
      mayWrite: () => false,
      flagged: () => false,
    },
    leftWords: madeUpLeft,
    flags: () => () => Promise.resolve({ messagePages: false }),
  });

/** A dalbo open on it, and the file operations that are its own. */
export interface Dalbo {
  readonly store: JsonStore<DalboFacts> & ShortHolds<DalboFacts>;
  readonly files: ReturnType<JsonStorage["last"]>;
}

export const dalboOn = async (
  storage: Pick<JsonStorage, "open" | "last">,
  author: Agent,
): Promise<Dalbo> => {
  const opened = await storage.open(author);
  return { store: commanded(opened), files: storage.last() };
};

/** How often something landed as another read. */
export interface Landed {
  readonly times: () => Counts;
}

/** What lands, how often at the most, and on whose lock. */
export interface Landing {
  readonly land: () => Promise<void>;
  readonly most: Counts;
  readonly lock: JsonStorage["lock"];
}

/** `land` done each time `reader` has just read a log and nobody has the lock, `most` times and no more: so what it read is behind already. */
export const landingAtEachReading = (reader: Dalbo, { land, most, lock }: Landing): Landed => {
  const landed: null[] = [];
  const { read } = reader.files.ops;
  vi.spyOn(reader.files.ops, "read").mockImplementation(async (path) => {
    const was = await read(path);
    if (path.endsWith(".log.jsonl") && lock.held.size === 0 && landed.length < most) {
      await land();
      landed.push(null);
    }
    return was;
  });
  return { times: () => countOf(landed) };
};
