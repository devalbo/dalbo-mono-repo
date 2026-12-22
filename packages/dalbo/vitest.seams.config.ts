import { packageSeamsConfig } from "dalbo-vitest-preset";

/**
 * dalbo's seam checks, tests/seams, no coverage (slice-012f, answer 14): each port's fake and its
 * Node adapter held to one set of cases, the verifier's half.
 */
export default packageSeamsConfig(import.meta.dirname);
