import type {
  Running,
  FilePath,
  AlarmClock,
  LockWait,
  DurationMs,
  LockHold,
  StoreFolder,
} from "dalbo-facts";
import type { Message } from "@optique/core/message";
import type { Stopper } from "#src/adapters/facts.ts";
import type { Inferred } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandResult } from "#src/commands/result.ts";
import type { slikNamedSchema } from "#src/pages/templates/slikShapes.ts";

/**
 * slice-033's contract as code: the signatures and structures both halves build to, types alone, so it typechecks and
 * runs nothing. What each does, the holding table, the refusals and the cases 1 to 18 are in `contract.md`, in the
 * slice's folder on `records`. The build implements each as `export const <name>: <Type> = …`. Changed only through the
 * slice's owner, as the `.md` is.
 */

/** The port's `holdingLock`: the body's result, or `StoreLocked` thrown, never "not held" (cl-vk7's). */
export type HoldingLock = <R>(
  folder: StoreFolder,
  body: (hold: LockHold) => Promise<R>,
) => Promise<R>;

/**
 * What `factsOver` is given, as one object in place of its three arguments (the reconciliation, C4): `lockWait` goes to
 * everything that waits, `running` tells a making folder whose maker is gone.
 */
export interface FactsGiven {
  readonly stopper: Stopper;
  readonly said: (words: Message) => void;
  readonly lockWait: LockWait;
  /** What every wait outside SQLite is timed by. */
  readonly clock: AlarmClock;
  readonly running: Running;
  /** An Evolu store's wait for the relay; null, its own. */
  readonly syncWaitMs: DurationMs | null;
}

/** `bodyError`: the body's error from a `SuppressedError`, any other as it is; used wherever a refusal is told by class. */
export type BodyError = (thrown: unknown) => unknown;

/**
 * The messages with a file in a box, by agent in byte order, then number; none with no JSON store or no boxes (C20).
 * Listed before the rows: a file is written after its row, so one listed first has its row by the time they're read.
 */
export type BoxFiles = (
  ctx: Context,
  root: FilePath,
) => Promise<readonly Inferred<typeof slikNamedSchema>[]>;

/** The first of `files` not in `held`, refused `BOX_NOT_IMPORTED`, or null: pure, in place of `views.contract.ts`'s (C20). */
export type BoxFilesRefusal = (
  files: readonly Inferred<typeof slikNamedSchema>[],
  held: readonly Inferred<typeof slikNamedSchema>[],
) => CommandResult<never> | null;
