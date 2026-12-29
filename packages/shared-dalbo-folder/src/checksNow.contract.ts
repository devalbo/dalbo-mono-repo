import type { ShownWords } from "dalbo-brands";
import type { Workers } from "./machine.contract.ts";
import type { CheckRun, RecordFormat, RunAndSuites } from "./sharedRecord.contract.ts";

/**
 * slice-046f1: what's running on this computer, asked by a command that runs no suite. By cl-albo1, 2026-12-28. In
 * `packages/shared-dalbo-folder/src/`.
 */

/** What the record has open, told apart by the lock that each run and suite holds while its process is there. */
export interface ChecksNow {
  readonly is: "seen";
  /**
   * The runs whose process is there, each with what's there of its suites. A suite with no worker yet is waiting. **A run with no suite waits
   * for nothing:** it's running, with no worker, as `pnpm check` is through its static checks.
   */
  readonly there: readonly RunAndSuites[];
  /**
   * Still open in the record, and nobody holds its lock: its process was killed, or ended without a word. The next change by anyone frees
   * its workers. **Never said to be running.** A run can be in both lists, by some of its suites. **The record is read, then the locks, then
   * the record again, and only what's open both times is here:** one that ended well between the first two isn't.
   */
  readonly gone: readonly RunAndSuites[];
  /** The most that all of them may have at once. */
  readonly workersInAll: Workers;
  /** Each branch and folder the record has ever had a run of, once each: so a name typed wrong can be told from a check that has ended. */
  readonly everRun: readonly Pick<CheckRun, "branch" | "folder">[];
}

/** Why it can't be said. Nothing here is thrown, and none of it is ever taken for "no check is there". */
export type ChecksNotSeen =
  /** A newer dalbo closed the record to this one: the format it needs, and the one this dalbo knows. */
  | {
      readonly is: "needs-newer";
      readonly file: ShownWords;
      readonly needs: RecordFormat["oldestAllowed"];
      readonly knows: RecordFormat["format"];
    }
  /** The record, a row of it or a lock that can't be read, and why. A lock's file that isn't there any more is nobody's, and isn't this. */
  | { readonly is: "unreadable"; readonly file: ShownWords; readonly why: ShownWords };

/**
 * A look, and nothing else. `sharedDalboFolder()` isn't used for it: that makes the folder and the record as it opens. **This makes, frees and
 * tidies nothing,** opens the record to read alone, and is said nowhere in it. SQLite's own `-shm` and `-wal` may be left beside the record,
 * as by any read of it, till the next writer closes. `no-record`: no suite has ever run here, and nothing is opened.
 */
export type LookAtChecks = () => ChecksNow | ChecksNotSeen | { readonly is: "no-record" };
