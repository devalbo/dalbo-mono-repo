import type { Inferred } from "dalbo-brands";
import type {
  checkNameFoundSchema,
  DevCheckPlaces,
  DevCheckType,
} from "../daily/devCheck.contract.ts";
import { DAILY_TASKS } from "../daily/kinds.ts";
import { devCheck } from "../daily/devChecks.ts";
import { type TaskRan, taskSchema } from "./quick.contract.ts";

/** What `pnpm quick` has moon run (slice-031g): `pnpm check`'s own list less its tests, and these. */

export const QUICK_TASKS: readonly DevCheckType[] = [
  devCheck("contract"),
  devCheck("quick-unit"),
  devCheck("scenarios-quick"),
];

type CheckNameFound = Inferred<typeof checkNameFoundSchema>;

const TESTS: ReadonlySet<unknown> = new Set([...Object.values(DAILY_TASKS), devCheck("scenarios")]);

const everywhere = (
  check: DevCheckType | CheckNameFound,
  places: DevCheckPlaces,
): readonly TaskRan["task"][] =>
  Object.entries(places)
    .filter(([name]) => name === String(check))
    .flatMap(([, names]) => names.map((name) => taskSchema.parse(`${name}:${check}`)));

/** Each static check wherever it runs, and the quick tests. `check` is what the root's `check` names, so one added there is here too. */
export const tasksToRun = (
  check: readonly CheckNameFound[],
  places: DevCheckPlaces,
): readonly TaskRan["task"][] =>
  [...check.filter((name) => !TESTS.has(name)), ...QUICK_TASKS].flatMap((name) =>
    everywhere(name, places),
  );

/** `check`'s tests that a quick run leaves out: every kind but the unit tests, which it has, or says whose it hasn't. */
export const testsLeftOut = (
  check: readonly CheckNameFound[],
  places: DevCheckPlaces,
): readonly TaskRan["task"][] =>
  check
    .filter((name) => TESTS.has(name) && String(name) !== String(DAILY_TASKS.unit))
    .flatMap((name) => everywhere(name, places));
