import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { SHARED_LOCK, type SharedRenderPorts } from "../src/pages/sharing.ts";
import type { FileOps } from "../src/fileOps.ts";
import { jsonFilesAt } from "../src/jsonFiles.ts";
import { holdLock, type Clock, TEN_SECONDS } from "dalbo-facts";
import type { MemoryFileOps } from "./memoryFileOps.ts";
import { lineOf, logOf, placedSchema } from "../src/logs.ts";
import { everyPageShared } from "../src/pages/pagesShared.ts";
import type { RenderPorts } from "../src/pages/pagesWritten.ts";
import type { PageRow } from "../src/pages/pagesOfRows.ts";
import { HOLDING_PAGES, JSON_ROOT, LOCK_FOLDER, STILL_CURRENT } from "./jsonStores.ts";
import { memoryLock, steppedClock, timedBy } from "dalbo-facts/shared-test";

/** A render over files in memory (slice-033b): its logs, its ports, and what a test does while the lock is free. */

const FILES = jsonFilesAt(JSON_ROOT);

/** `rows` added to their logs, as a write leaves them. */
export const logged = (files: MemoryFileOps["files"], rows: readonly PageRow[]): void => {
  for (const row of rows) {
    const log = FILES.at(logOf(placedSchema.parse(row)));
    files.set(log, `${files.get(log) ?? ""}${lineOf(row)}`);
  }
};

const takenSchema = counted("times a lock was taken", z.int().nonnegative());
type Taken = Inferred<typeof takenSchema>;

/** What a test says of a render's ports; the rest as dalbo has them. */
export interface RenderingOptions extends Partial<
  Pick<SharedRenderPorts, "said" | "sharing" | "stillCurrent" | "clock">
> {
  /** Run before each take of the lock but the first, while it's free, with how many there have been. */
  readonly whileFree?: (taken: Taken) => void;
}

/** A render's ports over `ops`, and how many times it took the lock. */
export const renderingOf =
  (portsOver: (ops: FileOps, said?: RenderPorts["said"]) => RenderPorts) =>
  (ops: FileOps, options: RenderingOptions = {}) => {
    const clock: Clock = options.clock ?? steppedClock();
    const lock = memoryLock();
    let taken = 0;
    const flagged: RenderPorts = portsOver(ops, options.said);
    const ports: SharedRenderPorts = {
      ...flagged,
      clock,
      sharing: options.sharing === undefined ? SHARED_LOCK : options.sharing,
      stillCurrent: options.stillCurrent ?? STILL_CURRENT,
      locking: (body) => {
        if (taken > 0) options.whileFree?.(taken);
        taken += 1;
        return holdLock(
          lock.port,
          timedBy(clock),
          LOCK_FOLDER,
          () => body(HOLDING_PAGES),
          TEN_SECONDS,
        );
      },
    };
    return { ports, taken: () => taken, held: () => lock.held.size > 0 };
  };

/** Every page of the store in memory rendered, or looked at with `check`. */
export const everyPageOf =
  (renderingOver: ReturnType<typeof renderingOf>) =>
  (ops: FileOps, check: boolean, options: RenderingOptions = {}) =>
    everyPageShared(renderingOver(ops, options).ports, FILES, check);
