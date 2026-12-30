import type { TestUserConfig } from "vitest/config";
import { saidOnStdout, sayingWhatWaits } from "./atTheRunsEnd.ts";
import { refusedByExit, refusingExpectedFailures } from "./expectedFailures.ts";
import { judgingSkips } from "./skipsAtTheEnd.ts";
import type { NotForThisRun } from "./skipsItself.contract.ts";
import { forEveryRun } from "./skipsItself.ts";
import { refusingWrittenOff } from "./writtenOff.ts";

/** Who judges a run's tests at its end, beside whoever reports them (slices 031a, 040, 040b and 041). */

/** A run's reporters, `default` unless it names its own, and the four beside them: an expected failure, a test written off and one that skips itself unsaid are refused, and those skipped, or let by as not built yet, are counted. */
export const reportersWith = (
  { reporters: own = "default" }: TestUserConfig,
  notFor: NotForThisRun | undefined,
): NonNullable<TestUserConfig["reporters"]> => [
  ...(Array.isArray(own) ? own : [own]),
  refusingExpectedFailures(refusedByExit),
  refusingWrittenOff(refusedByExit),
  judgingSkips(notFor ?? forEveryRun, saidOnStdout, refusedByExit),
  sayingWhatWaits(saidOnStdout, refusedByExit),
];
