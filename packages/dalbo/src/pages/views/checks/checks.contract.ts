import { counted, defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import type { FilePath, Timestamp } from "dalbo-facts";
import { z } from "zod";

/** `dalbo view checks` (slice-046f1): what it's told of this computer's checks, whoever's project each is, and why it can't be. */

const workersCountSchema = counted("workers, or none", z.int().nonnegative());
export type WorkersCount = Inferred<typeof workersCountSchema>;
const recordFormatSchema = counted("a format of the record", z.int().positive());

/** A slice or a folder, as it's typed and as the SLICE column has it. */
export const checksOfSchema = defaultBranded("ChecksOf", z.string().min(1)).schema();
export type ChecksOf = Inferred<typeof checksOfSchema>;

/** Where a check was run: its folder, whole, and the branch, null where nobody said it. */
export interface CheckPlace {
  readonly folder: FilePath;
  readonly branch: ShownWords | null;
}

export interface SuiteOpen {
  /** Its package and its kind of test, `dalbo:unit`. */
  readonly name: ShownWords;
  /** None yet is waiting. */
  readonly workers: WorkersCount;
  readonly askedAt: Timestamp;
}

/** One check: everything one command started. */
export interface CheckOpen extends CheckPlace {
  /** What was typed, `check:all`; for a suite started by itself, that and its name. */
  readonly command: ShownWords;
  readonly whose: ShownWords | null;
  readonly runFor: ShownWords | null;
  readonly since: Timestamp;
  readonly suites: readonly SuiteOpen[];
}

export interface ChecksSeen {
  readonly is: "seen";
  readonly there: readonly CheckOpen[];
  /** Its process, or some of its suites', went without a word: only those suites are in it. Never said to be running. */
  readonly gone: readonly CheckOpen[];
  readonly workersInAll: WorkersCount;
  /** Every place a check was ever run in, those long ended too. */
  readonly everIn: readonly CheckPlace[];
}

/** What a look at this computer's checks gives; `no-record` where no suite has ever run here. */
export type ChecksLooked =
  | ChecksSeen
  | { readonly is: "no-record" }
  | {
      readonly is: "needs-newer";
      readonly file: FilePath;
      readonly needs: Inferred<typeof recordFormatSchema>;
      readonly knows: Inferred<typeof recordFormatSchema>;
    }
  | { readonly is: "unreadable"; readonly file: FilePath; readonly why: ShownWords };

/** What the view has asked outside dalbo. */
export interface ContextChecksNow {
  readonly checksNow: {
    readonly look: () => Promise<ChecksLooked>;
    /** The branch git has a folder on now; null where it's on none, isn't there any more, or git isn't asked, as in a test. */
    readonly branchNow: (folder: FilePath) => Promise<ShownWords | null>;
  };
}
