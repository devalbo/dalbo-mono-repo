import type { Agent, FactSchemas, LockHold, RepoLists } from "dalbo-facts";
import { type JsonFiles, jsonFilesAt } from "#src/jsonFiles.ts";
import { type UnderHold, underHoldOf } from "#src/jsonLook.ts";
import type { LeftFile } from "#src/pages/leftToPage.ts";
import type { bothLocks } from "#src/pages/letGo.ts";
import type { ReadForPages } from "#src/pages/pagesAfter.ts";
import type { LogsRead } from "#src/reading/logsNeeded.contract.ts";
import { logsReadOver } from "#src/reading/logsRead.ts";
import { journalFinished } from "#src/writing/jsonWrite.ts";
import type { JsonPlace, JsonPorts } from "./storeGiven.ts";

/** The JSON store as it's opened, and what's read of it under its lock (slices 003a3 and 033c). */

/** The store as opened: where, with what, as whom. */
export interface Opened<S extends FactSchemas<S>> extends LogsRead {
  readonly schemas: S;
  readonly place: JsonPlace;
  readonly ports: JsonPorts;
  readonly files: JsonFiles;
  readonly author: Agent;
  readonly lists: RepoLists;
  /** Every log as a hold's first need of it found it, a stopped write's journal replayed before (slice-033c, Design 4). */
  readonly underHold: UnderHold;
  /** What its writes have left to be put on pages, till it lets the store go (slice-033c, Design 13a). */
  readonly left: Set<LeftFile>;
}

/** The store as it's opened, nothing read yet. */
export const openedOf = <S extends FactSchemas<S>>(
  given: Pick<Opened<S>, "schemas" | "place" | "ports" | "author" | "lists">,
): Opened<S> => {
  const { schemas, place, ports } = given;
  const files = jsonFilesAt(place.root);
  const logs = logsReadOver({ ...ports, files }, schemas);
  const underHold = underHoldOf(logs.whole, {
    replayed: () => journalFinished(ports.ops, files),
    stillCurrent: ports.stillCurrent,
  });
  return { ...given, ...logs, files, underHold, left: new Set() };
};

/** Its rows as pages are made from them, under the lock. */
export const rowsNow = async <S extends FactSchemas<S>>(
  opened: Opened<S>,
): Promise<ReadForPages["rows"]> => {
  await journalFinished(opened.ports.ops, opened.files);
  const { rows } = await opened.whole();
  return rows.map(({ type, stored }) => ({ type, ...stored }));
};

/** What's done with its lock had, the store still this dalbo's; and whether a write was stopped partway, asked without it. */
interface LockedParts {
  readonly current: <R>(body: (hold: LockHold) => Promise<R>) => Promise<R>;
  readonly halfWritten: () => Promise<boolean>;
  /** A stopped write's journal, replayed. */
  readonly replay: () => Promise<void>;
}

/** The lock with the store asked whether it's still current, and whether a write was stopped partway. */
export const lockedParts = <S extends FactSchemas<S>>(
  { ports, files }: Opened<S>,
  { locking }: Pick<ReturnType<typeof bothLocks>, "locking">,
): LockedParts => {
  const current: LockedParts["current"] = (body) =>
    locking(async (hold) => {
      await ports.stillCurrent();
      return body(hold);
    });
  return {
    current,
    halfWritten: async () => {
      const journal = await ports.ops.read(files.journal);
      return journal !== null;
    },
    replay: () => current(() => journalFinished(ports.ops, files)),
  };
};
