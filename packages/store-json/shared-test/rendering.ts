import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { SHARED_LOCK, type SharedRenderPorts } from "#src/pages/sharing.ts";
import type { FileOps } from "#src/fileOps.ts";
import { jsonFilesAt } from "#src/jsonFiles.ts";
import { holdLock, type Clock, TEN_SECONDS } from "dalbo-facts";
import { everyPageShared } from "#src/pages/pagesShared.ts";
import type { RenderPorts } from "#src/pages/pagesWritten.ts";
import { HOLDING_PAGES, JSON_ROOT, LOCK_FOLDER, stillThisDalbos } from "./jsonStores.ts";
import { memoryLock, steppedClock, timedBy } from "dalbo-facts/shared-test";

/** A render over files in memory (slice-033b): its ports, and what a test does while the lock is free. */

const FILES = jsonFilesAt(JSON_ROOT);

const takenSchema = counted("times a lock was taken", z.int().nonnegative());
type Taken = Inferred<typeof takenSchema>;

/** What a test says of a render's ports; the rest as dalbo has them. */
export interface RenderingOptions extends Partial<
  Pick<SharedRenderPorts, "said" | "sharing" | "stillCurrent" | "clock">
> {
  /** Run before each take of the lock but the first, while it's free, with how many there have been. */
  readonly whileFree?: (taken: Taken) => void;
}

/** A render's ports, how many times it has taken the lock, and whether it has it now. */
export interface RenderingMade {
  readonly ports: SharedRenderPorts;
  readonly taken: () => Taken;
  readonly held: () => boolean;
}
type RenderingOver = (ops: FileOps, options?: RenderingOptions) => RenderingMade;
type EveryPageOver = (
  ops: FileOps,
  check: boolean,
  options?: RenderingOptions,
) => ReturnType<typeof everyPageShared>;

/** A render's ports over `ops`, and how many times it took the lock. */
export const renderingOf =
  (portsOver: (ops: FileOps, said?: RenderPorts["said"]) => RenderPorts): RenderingOver =>
  (ops, asked) => {
    const options = asked ?? {};
    const clock: Clock = options.clock ?? steppedClock(0);
    const lock = memoryLock();
    const taken = { times: 0 };
    const flagged: RenderPorts = portsOver(ops, options.said);
    const ports: SharedRenderPorts = {
      ...flagged,
      clock,
      sharing: options.sharing === undefined ? SHARED_LOCK : options.sharing,
      stillCurrent: options.stillCurrent ?? stillThisDalbos,
      locking: (body) => {
        if (taken.times > 0) options.whileFree?.(taken.times);
        taken.times += 1;
        return holdLock(
          { lock: lock.port, timing: timedBy(clock), folder: LOCK_FOLDER, lockWait: TEN_SECONDS },
          () => body(HOLDING_PAGES),
        );
      },
    };
    return { ports, taken: () => taken.times, held: () => lock.held.size > 0 };
  };

/** Every page of the store in memory rendered, or looked at with `check`. */
export const everyPageOf =
  (renderingOver: RenderingOver): EveryPageOver =>
  (ops, check, options) =>
    everyPageShared(renderingOver(ops, options).ports, FILES, check);
