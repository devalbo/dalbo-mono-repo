import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/** A process's id, as the system gives it. */
export const pidSchema = defaultBranded("Pid", z.int().min(1)).schema();
export type Pid = Inferred<typeof pidSchema>;
/** How a process ended, as the system gives it: 0 is well, and below it Node's own word that it never started. */
export const exitCodeSchema = defaultBranded("ExitCode", z.int()).schema();
export type ExitCode = Inferred<typeof exitCodeSchema>;
/** Whether a process still runs: what was making a folder and is gone is taken in by the next (slice-033, Design 4). */
export type Running = (pid: Pid) => Promise<boolean>;
