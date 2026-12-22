import { notBuilt } from "dalbo-brands";
import type { GitCheckpoints, RecordsCheckpoint } from "./checkpoint.contract.ts";

/** slice-033b's stub: `records checkpoint`. */
export const recordsCheckpoint: RecordsCheckpoint = () => notBuilt("recordsCheckpoint");

/** slice-033b's stub: git for a checkpoint, over `Processes`. */
export const gitCheckpoints: GitCheckpoints = () => ({
  state: () => notBuilt("Checkpoints.state"),
  changed: () => notBuilt("Checkpoints.changed"),
  stage: () => notBuilt("Checkpoints.stage"),
  commit: () => notBuilt("Checkpoints.commit"),
  unstage: () => notBuilt("Checkpoints.unstage"),
});
