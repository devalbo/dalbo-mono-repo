import { z } from "zod";
import type { ErrorCode } from "../commands/result.ts";
import type { DalboFacts, FactOf } from "../facts/schema.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import type { RepoId } from "../facts/storeWhere.ts";

/** A store a pair or trio holds, or one alone: what a row has to reach (slice-003a3, Design 5). */
export const heldStoreSchema = z.enum(["sqlite", "evolu", "json"]);
export type HeldStore = z.output<typeof heldStoreSchema>;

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
  readonly refused: (code: ErrorCode) => void;
  /** Where the command's store is: the repo's id and the stores it holds, once it's judged. */
  readonly placed: (at: Placed) => void;
  readonly joining: (into: Joining) => Promise<Joined>;
}
