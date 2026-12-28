import { devCheckTypeSchema } from "./checkList.contract.ts";
import type { Inferred } from "dalbo-brands";
import type { z } from "zod";
import type {
  checkedPackageSchema,
  checkNameFoundSchema,
  DevCheck,
  DevCheckPlaces,
} from "./devCheck.contract.ts";

/** A check by its name, and where it runs (slices 038a and 047a). Every way the list, the scripts and moon's files disagree is judged by the tests, `tests/helpers/devCheckProblems.ts`. */

type CheckedPackage = Inferred<typeof checkedPackageSchema>;

/** A check named in our own code: a word that isn't in the list doesn't compile. */
export const devCheck: DevCheck = (word) => devCheckTypeSchema.parse(word);

/** The packages each check runs in, by its name, whatever brand that has. */
export const placesOf = (
  places: DevCheckPlaces,
): ReadonlyMap<z.input<typeof checkNameFoundSchema>, readonly CheckedPackage[]> =>
  new Map(Object.entries(places));
