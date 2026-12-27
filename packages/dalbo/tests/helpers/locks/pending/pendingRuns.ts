import { counted, defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import type { Agent, BecauseFreeText, ExitCode } from "dalbo-facts";
import { z } from "zod";
import type { LockMeasure } from "#src/recording/usage/lockTimings.contract.ts";

/** What `pendingWorld.ts` is asked for, and what it tells of each run (slice-033a, case 14). */

export type OneStore = "sqlite" | "evolu";

/** Where a run is among the others, from 0. */
export const runPlaceSchema = counted("a run's place", z.int().nonnegative());
export type RunPlace = Inferred<typeof runPlaceSchema>;
/** After how many operations on files a run is stopped. */
export const stopAfterSchema = counted("operations before a run is stopped", z.int().positive());
type StopAfter = Inferred<typeof stopAfterSchema>;
/** What a file's name has after the pending file's own. */
export const nameEndSchema = defaultBranded("PendingNameEnd", z.string()).schema();
export type NameEnd = Inferred<typeof nameEndSchema>;

/** A command as it's asked for: known by its `--because`, wherever it's kept. */
export interface Asked {
  readonly name: BecauseFreeText;
  readonly author: Agent;
  readonly kind: "write" | "read" | "view";
  readonly stopAfter: StopAfter | null;
  /** The run, by its place in those asked with it, whose process number this one has again, once that's over. */
  readonly sameProcessAs: RunPlace | null;
}

/** A command as it went. */
export interface Went extends Asked {
  readonly measures: readonly LockMeasure[];
  began: boolean;
  /** Null while it's going, and for one that was stopped. */
  code: ExitCode | null;
  readonly printed: ShownWords[];
  readonly said: ShownWords[];
}

/** What's kept of a run in one line of a file: its name, and whether its measures are with it. */
export interface Waiting {
  readonly name: BecauseFreeText;
  readonly locks: boolean;
}
