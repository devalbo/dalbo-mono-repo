import type { FilePath, FileText, Timestamp } from "dalbo-facts";
import type { Tool, ToolArg } from "#src/adapters/ports.ts";
import type { RunLogged } from "./dalboCheck.contract.ts";
import type { Exited } from "./followed.ts";

/** What `dalbo check` has done outside it (slice-003a4). */

/** `text` put at the end of `log`, made with its folder where it isn't there. */
export type AddsToLog = (log: FilePath, text: FileText) => Promise<void>;

/** The repo's program for its checks started in `cwd`, what it prints going to the terminal as it is, till it ends (Design 2). A stop asked of dalbo is the program's to answer. */
export type StartsChecks = (tool: Tool, args: readonly ToolArg[], cwd: FilePath) => Promise<Exited>;

/** Each folder in `reports` that's named as a run and was last written before then, taken away (Design 11). It never throws: one that's left changes no check. */
export type ClearsReports = (reports: FilePath, before: Timestamp) => Promise<void>;

type Began = Extract<RunLogged, { readonly is: "began" }>;

/** What's asked of this computer and this shell, for a run of checks. */
export interface ChecksOutside {
  readonly starts: StartsChecks;
  readonly adds: AddsToLog;
  readonly clears: ClearsReports;
  /** Till the next look at what the program has told. */
  readonly waits: () => Promise<void>;
  readonly newRun: () => Began["run"];
  /** How busy it is now, and its cores. */
  readonly computer: () => Pick<Began, "loadAtStart" | "coreCount">;
  /** When this computer was last started: a process from before then is gone, whatever has its number now. */
  readonly bootedAt: () => Timestamp;
  /** `INIT_CWD`: where it was typed, as pnpm says it, which starts a script at the root. Null where pnpm didn't start this. */
  readonly typedIn: FilePath | null;
  /** `DALBO_CHECK_FOR`: what the run is for, in the words of whoever started it. */
  readonly runFor: Began["runFor"];
}

/** Of a context, what `dalbo check` alone needs. */
export interface ContextChecks {
  readonly checks: ChecksOutside;
}
