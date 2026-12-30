import type { DeepReadonly } from "dalbo-brands";
import type { TestSpecification, Vitest } from "vitest/node";
import type { RunAsked } from "./writtenOff.contract.ts";

/** Whether a run was asked for some of its tests only, for the reporters that judge what it skipped (slices 040 and 040b). */

/** A run's own filters, by a name or a tag, as far as this looks. */
type Filters = Pick<Vitest["config"], "testNamePattern"> &
  DeepReadonly<Pick<Vitest["config"], "tagsFilter">>;
/** A test file of the run, with the lines asked for in it, where some were. */
type FileAsked = DeepReadonly<Pick<TestSpecification, "testLines">>;

/** A filter by file leaves no test of a file out, so it isn't one. */
export const askedOf = (
  { testNamePattern, tagsFilter }: Filters,
  files: readonly FileAsked[],
): RunAsked =>
  testNamePattern !== undefined ||
  (tagsFilter ?? []).length > 0 ||
  files.some(({ testLines }) => (testLines ?? []).length > 0)
    ? "some-by-a-filter"
    : "every-test";

interface WithFilters {
  readonly config: Filters;
}
/** What Vitest calls of a reporter before a run's tests, as far as this hears it. */
export interface HearsWhatsAsked {
  readonly onInit: (vitest: WithFilters) => void;
  readonly onTestRunStart: (files: readonly FileAsked[]) => void;
}

/** What Vitest told last: a watched run is told of again before its next. */
const toldFirst = (filters: Filters, asked: RunAsked) => ({ filters, asked });

/** `hears`, for a reporter to have as its own, and what the run it's in was asked for by then. */
interface WhatsAsked {
  readonly hears: HearsWhatsAsked;
  readonly asked: () => RunAsked;
}
export const whatsAsked = (): WhatsAsked => {
  const told = toldFirst({}, "every-test");
  return {
    hears: {
      onInit: ({ config }) => {
        told.filters = config;
      },
      onTestRunStart: (files) => {
        told.asked = askedOf(told.filters, files);
      },
    },
    asked: () => told.asked,
  };
};
