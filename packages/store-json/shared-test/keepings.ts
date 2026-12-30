import { type DalboFacts, FACTS, type LockHold, TEN_SECONDS } from "dalbo-facts";
import { memoryLock, memoryLockOf, steppedClock, timedBy } from "dalbo-facts/shared-test";
import { type JsonPath, jsonPathSchema } from "#src/fileOps.ts";
import { type JsonKeeping, jsonKeeping } from "#src/keeping/jsonKeeping.ts";
import type { JsonKeepingPorts, JsonPlace, JsonPorts } from "#src/keeping/storeGiven.ts";
import { JSON_ROOT, LOCK_FOLDER, type PagesGiven, stillThisDalbos } from "./jsonStores.ts";
import type { MemoryFileOps } from "./memoryFileOps.ts";

/** The JSON store in memory looked after as `StoreKeeping` asks, for its tests and dalbo's (slice-062c). */

/** How a keeping is had: under its folder's lock, or a hold of it. */
interface KeepingHow extends Pick<JsonPorts, "stillCurrent" | "said" | "lock"> {
  readonly held: LockHold | null;
  /** Where it is. */
  readonly at: JsonPlace;
}
/** What a test may say of it, beyond the usual. */
export type KeepingOptions = Partial<KeepingHow>;

const USUAL: Omit<KeepingHow, "lock"> = {
  held: null,
  said: () => {
    // a test that reads what's said gives its own
  },
  stillCurrent: stillThisDalbos,
  at: { root: JSON_ROOT, lockFolder: LOCK_FOLDER },
};

/** An empty folder in memory: its files are kept by their paths, so one with none in it is a name alone. */
const inFolder = (at: JsonPath): JsonPath => jsonPathSchema.parse(`${at}/.folder`);

/** Folders over the files in memory. */
const foldersOf = ({
  files,
}: Pick<MemoryFileOps, "files">): Pick<JsonKeepingPorts, "isFolder" | "madeFolder"> => ({
  isFolder: (folder) => [...files.keys()].some((path) => path.startsWith(`${folder}/`)),
  madeFolder: (folder) => {
    files.set(inFolder(folder), "");
    return Promise.resolve();
  },
});

/** Over `memory`'s files, at the tests' root unless said, with a lock of its own unless it's given a hold. */
export const keepingOver = (
  memory: Pick<MemoryFileOps, "ops" | "files">,
  { pages, flags, leftWords }: PagesGiven,
  options: KeepingOptions,
): JsonKeeping<DalboFacts> => {
  const own = { ...USUAL, lock: memoryLock().port };
  const { held, said, stillCurrent, at, lock } = { ...own, ...options };
  const ports: JsonKeepingPorts = {
    ...foldersOf(memory),
    ops: memory.ops,
    lock,
    pagesLock: memoryLockOf("pages").port,
    timing: timedBy(steppedClock(0)),
    lockWait: TEN_SECONDS,
    said,
    featureFlags: flags(memory.ops, at, said),
    pages,
    leftWords,
    stillCurrent,
  };
  return jsonKeeping(FACTS, ports, { root: at.root, held })(at.lockFolder);
};
