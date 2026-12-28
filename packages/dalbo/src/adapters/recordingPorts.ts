import type { CommandError } from "#src/commands/result.ts";
import type { DalboFacts, FactOf, Agent, HeldStore, RepoId, Timestamp } from "dalbo-facts";

/** Where a run's store is, once judged. */
export interface Placed {
  readonly repoId: RepoId;
  readonly holds: readonly HeldStore[];
}

/** The write a recorded run's rows join: who writes, into which of the stores held, in which repo. */
export interface Joining {
  readonly me: Agent;
  readonly repoId: RepoId;
  /** The stores the write goes into: the pair's both, or one. */
  readonly into: readonly HeldStore[];
  /** The stores the folder holds: each row has to reach every one. */
  readonly holds: readonly HeldStore[];
}

/** The rows a write carries for the run, and what's done once it's written, or refused. */
export interface Joined {
  readonly facts: readonly FactOf<DalboFacts>[];
  readonly settle: (written: boolean) => Promise<void>;
}

/**
 * A command's run, as it's recorded (slice-013a, Designs 2 and 24): told the refusal it ends with,
 * and asked, by a write the command makes, for the rows that go in it: its own, and its author's
 * pending rows.
 */
export interface Recording {
  /** When the run started, as its row has it: a look tells what's timed before this (slice-033c, Design 7). */
  readonly startedAt: Timestamp;
  readonly refused: (error: CommandError) => void;
  /** Its exit, not 0, says what it found, not a refusal: done (slice-012d, POLL-07: `poll --exit-code`'s 1). */
  readonly found: () => void;
  /** Where the command's store is: the repo's id and the stores it holds, once it's judged. */
  readonly placed: (at: Placed) => void;
  readonly joining: (into: Joining) => Promise<Joined>;
}
