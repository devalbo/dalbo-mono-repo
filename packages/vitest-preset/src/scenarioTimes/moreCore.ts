import { partMsSchema } from "./scenarioTimes.contract.ts";
import type { MoreCore } from "./compared.ts";

/**
 * How much more time with a core than it had names a scenario (slice-031i, Design 7). **Not set by trial yet: step 4's three runs set it,** so
 * that a quiet run and a busy one of the same commit name none. Till then it's above the 1.3 times that a busy day was seen to take, and half a second
 * beside it, so that a scenario of a few hundred ms isn't named for noise.
 */
export const mostCore: MoreCore = (was) => partMsSchema.parse(Math.round(was * 1.5) + 500);
