import { counted, type Inferred, shownWordsSchema } from "dalbo-brands";
import { repoPathSchema } from "dalbo-limits";
import { z } from "zod";

/**
 * slice-069: small faults planted by StrykerJS in what a slice changed, and those no unit test caught. By cl-albo1, 2026-12-28. In
 * `packages/planted-faults/src/`. What Stryker's own report says is read into these at one place, so nothing else knows its form.
 */

const faultsSchema = counted("planted faults", z.int().min(0));
const lineSchema = counted("a line in a file, from 1", z.int().positive());

/** `no-test-failed`: tests ran it, and all passed. `no-test-ran-it`: none reached it. */
export const whyLeftSchema = z.enum(["no-test-failed", "no-test-ran-it"]);
export type WhyLeft = Inferred<typeof whyLeftSchema>;

/** One that no test caught: where, what was there, and what was put in its place. */
export const faultLeftSchema = z.strictObject({
  file: repoPathSchema,
  line: lineSchema,
  was: shownWordsSchema,
  became: shownWordsSchema,
  why: whyLeftSchema,
});
export type FaultLeft = Inferred<typeof faultLeftSchema>;

/**
 * What a run came to. `ranTooLong` were caught by never ending; `couldNotRun` broke before a test could, and say nothing of the tests.
 * There's no score in it, so none can be asked for.
 */
export const faultsPlantedSchema = z
  .strictObject({
    files: z.array(repoPathSchema).min(1),
    planted: faultsSchema,
    caught: faultsSchema,
    ranTooLong: faultsSchema,
    couldNotRun: faultsSchema,
    /** Left out by the settings, as a kind that was found to be noise. */
    ignored: faultsSchema,
    /** Files that changed and are never planted in, since they end processes or delete: for planting by hand. */
    leftOut: z.array(repoPathSchema),
    left: z.array(faultLeftSchema),
  })
  .refine(
    ({ planted, caught, ranTooLong, couldNotRun, ignored, left }) =>
      planted === caught + ranTooLong + couldNotRun + ignored + left.length,
    { error: "every fault planted is caught, ran too long, couldn't run, is ignored, or is left" },
  );
export type FaultsPlanted = Inferred<typeof faultsPlantedSchema>;

/** Why nothing was planted. The first ends well; with either of the others the list would mean nothing. */
export const notPlantedSchema = z.enum([
  "nothing-changed",
  "tests-fail-as-they-are",
  "stryker-stopped",
]);
export type NotPlanted = Inferred<typeof notPlantedSchema>;
