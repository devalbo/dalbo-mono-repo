import type { DurationMs, FilePath } from "dalbo-facts";
import type { ShownWords } from "dalbo-brands";
import type { ReportsThere } from "#src/recording/trouble/killed/killed.contract.ts";
import type { LocksDone } from "#src/recording/trouble/held.ts";
import type {
  Computer,
  Longest,
  Moment,
  Report,
  ReportsIn,
  StepDone,
  Trouble,
  Worked,
} from "#src/recording/trouble/trouble.contract.ts";

/** What a command is watched by (slice-033d, Design 12): the clock, the locks and the steps, the computer, and where its reports go. */

/** What a command's locks and steps came to. */
export interface CameTo extends LocksDone {
  readonly steps: readonly StepDone[];
}

/** What's still going of them. */
export type Going = Pick<CameTo, "holds" | "steps">;

/** What a command is held to: its longest times, and the longest wait that's no trouble. */
export interface Limits {
  readonly longest: Longest;
  readonly waitMs: DurationMs;
}

/** What's called no more. */
type Stopped = () => void;

/** What this process has had of the computer up to now, by counters it keeps anyway (slice-033d3, Design 3). */
export type Counters = Pick<Worked, "processorMs" | "mostMemoryMb" | "waitsForMemory">;

export interface TroublePorts {
  /** The command's own clock, which its locks and its steps are timed by. */
  readonly moment: () => Moment;
  /** The time for people. */
  readonly now: () => Report["at"];
  /** What's come since this was last asked. */
  readonly since: () => CameTo;
  /** What's still going: each hold and each step begun and not ended, up to now. */
  readonly going: () => Going;
  /** Since when a lock has been waited for that isn't had yet; null where none is. */
  readonly waitingFrom: () => Moment | null;
  readonly me: Pick<Report, "process" | "clanker">;
  readonly computer: () => Omit<Computer, "diskWriteMs">;
  readonly counters: () => Counters;
  readonly reportsIn: ReportsIn;
  /** A command's own limits, or the one a test gives in place of each. */
  readonly limits: (longest: Longest) => Limits;
  /** Once, after so long: never what keeps a command alive. */
  readonly after: (ms: DurationMs, run: () => void) => Stopped;
  /** Once, as the process is about to end with its command not done. */
  readonly drained: (told: () => void) => Stopped;
  /** Once, as something is thrown outside any call, which ends the process. */
  readonly crashed: (told: (error: Error) => Promise<void>) => Stopped;
  /** Said after what the command threw is, so it's the last line. */
  readonly sayLast: (words: ShownWords) => void;
}

type Fault = Extract<Trouble, { readonly is: "store-fault" }>;
export type StoreFault = (
  fault: Omit<Fault, "is" | "message"> & Required<Pick<Fault, "where" | "writing">>,
) => void;

/** `Context` gains it: what a command is watched by, left out where nothing is, as in a test. */
export interface ContextTrouble {
  readonly trouble?: TroublePorts;
  /** The reports in a folder, for `usage --trouble`, there whether or not anything's watched. */
  readonly troubleReports?: (folder: FilePath) => ReportsThere;
  /** Told a store's fault as it's refused, and the row it was over where that's known; left out where nothing's watched. */
  readonly storeFault?: StoreFault;
}
