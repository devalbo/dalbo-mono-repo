import { type ShownWords, shownWords } from "dalbo-brands";
import type { SharedDalboFolder } from "dalbo-shared-dalbo-folder";
import { type DevCheckType, devCheckTypeSchema } from "#src/daily/checkList.contract.ts";
import type { RunSeen } from "./results.ts";

/** How long each suite of a run waited for its workers, by this computer's shared record (slice-003a4, Design 13). */

type Suite = ReturnType<SharedDalboFolder["suitesEndedOf"]>[number];
type Suites = readonly Pick<Suite, "package" | "tests" | "askedAt" | "startedAt">[];

/** What the record calls a check's tests, where that isn't the check's own name. */
const TESTS_OF = new Map<DevCheckType, ShownWords>([
  [devCheckTypeSchema.parse("coverage"), shownWords("unit")],
  [devCheckTypeSchema.parse("quick-unit"), shownWords("unit")],
]);
const testsOf = (check: DevCheckType) => TESTS_OF.get(check) ?? check;

const waitOf = (suite: Suites[number] | undefined) => {
  if (suite === undefined || suite.startedAt === null) return null;
  return Date.parse(suite.startedAt) - Date.parse(suite.askedAt);
};

/** By the last suite of its kind in its package that ended there with workers. */
export const waitedIn = (suites: Suites): RunSeen["waited"] => {
  const lastOf = (check: DevCheckType, place: Parameters<RunSeen["waited"]>[1]) =>
    suites.findLast(
      (each) => String(each.package) === place && String(each.tests) === testsOf(check),
    );
  return (check, place) => waitOf(lastOf(check, place));
};
