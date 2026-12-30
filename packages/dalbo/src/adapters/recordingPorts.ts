import type { CommandError } from "#src/commands/result.ts";
import type { CommandName, DalboFacts, FactOf, Agent, RepoId, Timestamp } from "dalbo-facts";
import type { WritesTo } from "dalbo-store-interface";

/** Where a run's store is, once judged. */
export interface Placed {
  readonly repoId: RepoId;
}

/** The write a recorded run's rows join: who writes, how far it goes, in which repo. */
export interface Joining {
  readonly me: Agent;
  readonly repoId: RepoId;
  /** The workspace's stores the write doesn't reach: each row has to, before it's let go. */
  readonly lacks: WritesTo["lacks"];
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
  /** Which command it is, by its catalog's id; null for words that name none. */
  readonly command: CommandName | null;
  /** When the run started, as its row has it: a look tells what's timed before this (slice-033c, Design 7). */
  readonly startedAt: Timestamp;
  readonly refused: (error: CommandError) => void;
  /** Its exit, not 0, says what it found, not a refusal: done (slice-012d, POLL-07: `poll --exit-code`'s 1). */
  readonly found: () => void;
  /** Where the command's store is: the repo's id, once it's judged. */
  readonly placed: (at: Placed) => void;
  readonly joining: (into: Joining) => Promise<Joined>;
}
