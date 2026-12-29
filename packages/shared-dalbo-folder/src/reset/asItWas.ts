import { existsSync, readFileSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { z } from "zod";
import type { FolderPath, Places } from "#src/node/places.ts";
import { allReadIn, formatIn, runningIn } from "#src/node/rows.ts";
import { type Connection, openedToRead } from "#src/node/sqlite.ts";
import { brokenBy } from "#src/say/broken.ts";
import {
  type RecordFormat,
  type RunAndSuites,
  SHARED_RECORD,
  sharedViewSchema,
} from "#src/sharedRecord.contract.ts";
import { readOfCopy } from "./copied.ts";
import type { SeenRunning } from "./running.ts";
import type { StillRunning, WasWrong } from "./reset.contract.ts";

/** The old record, as far as it can be read: what was wrong with it, whom it's closed to, and who's who in it (slice-031h6). */

/** What `read` gives, or null where the record is what's wrong. Anything else that's wrong is thrown. */
const orNull = <Read>(record: FolderPath, read: () => Read): Read | null => {
  try {
    return read();
  } catch (error) {
    if (brokenBy(z.instanceof(Error).parse(error), { record }) === null) throw error;
    return null;
  }
};

const wrongIn = (connection: Connection, record: FolderPath): WasWrong => {
  try {
    allReadIn(connection, record);
    const [checked] = connection.all(shownWords("pragma integrity_check(1)"));
    const said = shownWords(String(checked?.["integrity_check"]));
    return said === "ok" ? { is: "nothing-found" } : { is: "not-sqlite", said };
  } catch (error) {
    const broken = brokenBy(z.instanceof(Error).parse(error), { record });
    if (broken === null) throw error;
    return broken;
  }
};

/** `read` of a copy of the record in `from`, or `none` where there's no record. */
const readIn = <Read>(
  places: Places,
  from: FolderPath,
  {
    read,
    none,
  }: { readonly read: (connection: Connection, record: FolderPath) => Read; readonly none: Read },
): Read =>
  readOfCopy(places, from, (record) => {
    if (!existsSync(record)) return none;
    const connection = openedToRead(record);
    try {
      return read(connection, record);
    } finally {
      connection.close();
    }
  });

const NOT_THERE: WasWrong = {
  is: "not-readable",
  said: shownWords(`${SHARED_RECORD} isn't there`),
};
export const wasWrong = (places: Places, from: FolderPath): WasWrong =>
  readIn(places, from, { read: wrongIn, none: NOT_THERE });

/** The oldest format whose dalbo may use the record, or null where that can't be read. */
export const oldestAllowedIn = (
  places: Places,
  from: FolderPath,
): RecordFormat["oldestAllowed"] | null =>
  readIn(places, from, {
    read: (connection, record) => orNull(record, () => formatIn(connection, record).oldestAllowed),
    none: null,
  });

const runningOf = (places: Places): readonly RunAndSuites[] | null =>
  readIn(places, places.folder, {
    read: (connection, record) => orNull(record, () => runningIn(connection, record)),
    none: null,
  });

const viewOf = ({ view }: Places) => {
  try {
    return sharedViewSchema.parse(JSON.parse(readFileSync(view, "utf8")));
  } catch {
    return null;
  }
};

/** Each one's words, from the record, or else from the view of it; or it's said by its process alone. */
export const named = (places: Places, seen: readonly SeenRunning[]): readonly StillRunning[] => {
  const record = runningOf(places);
  const view = record === null ? viewOf(places) : null;
  const runs = record?.map(({ run }) => run) ?? view?.runs ?? [];
  const suites =
    record?.flatMap((each) => each.suites.map(({ suite }) => suite)) ?? view?.suites ?? [];
  return seen.map(({ id, ...each }) => {
    const suite = suites.find((one) => one.id === id);
    const run = runs.find((one) => one.id === (suite?.run ?? id));
    if (run === undefined) return { ...each, who: null, what: null };
    const its = suite === undefined ? "" : `: ${suite.package}, ${suite.tests}`;
    return {
      ...each,
      who: run.who,
      what: shownWords(`${run.who ?? "somebody"}'s ${run.command}${its}`),
    };
  });
};
