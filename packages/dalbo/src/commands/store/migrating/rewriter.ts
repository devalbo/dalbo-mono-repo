import { defaultLabelsBlob } from "dalbo-facts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import { REWRITES } from "#src/facts/migrating/steps.ts";
import type { Place } from "#src/commands/storeAccess.ts";

/** Who rewrites an older dalbo's rows, for which migration, its labels naming dalbo's (R8). */
export const rewriterOf = async (place: Place): Promise<Rewriter> => ({
  runner: place.me,
  migration: REWRITES,
  labelsBlob: await defaultLabelsBlob(),
});
