import type { DevCheckType } from "#src/daily/checkList.contract.ts";
import { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
import { checksOf } from "#src/daily/checksOf.ts";
import type { DevCheckPlaces } from "#src/daily/devCheck.contract.ts";
import { devCheck, placesOf } from "#src/daily/devChecks.ts";
import { type TaskRan, taskSchema } from "./quick.contract.ts";

/** What `pnpm quick` has moon run (slice-031g): each check whose row says so, wherever it runs (slice-047a). */

type Tasks = readonly TaskRan["task"][];

const everywhere = (check: DevCheckType, places: DevCheckPlaces): Tasks =>
  (placesOf(places).get(check) ?? []).map((name) => taskSchema.parse(`${name}:${check}`));

const QUICK = checksOf(checkCommandSchema.parse("quick"));
const CHECK = checksOf(checkCommandSchema.parse("check"));
/** The unit tests, which a quick run has in part, or says whose it hasn't. */
const UNIT = devCheck("coverage");

export const tasksToRun = (places: DevCheckPlaces): Tasks =>
  QUICK.flatMap((check) => everywhere(check, places));

/** What `check` runs and a quick run leaves out, but the unit tests. */
export const testsLeftOut = (places: DevCheckPlaces): Tasks =>
  CHECK.filter((check) => !QUICK.includes(check) && check !== UNIT).flatMap((check) =>
    everywhere(check, places),
  );
