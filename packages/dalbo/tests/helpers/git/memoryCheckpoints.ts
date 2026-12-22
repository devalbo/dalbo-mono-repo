import { notBuilt } from "dalbo-brands";
import type { Checkpoints } from "../../../src/commits/checkpoint.contract.ts";
import type { GitByHand } from "./gitByHand.ts";

/** `Checkpoints` over an index in memory, no process run, and what drives it. The builder's (slice-033b). */
export const memoryCheckpoints = (): {
  readonly checkpoints: Checkpoints;
  readonly git: GitByHand;
} => notBuilt("memoryCheckpoints");
