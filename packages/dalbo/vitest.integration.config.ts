import { packageIntegrationConfig } from "dalbo-vitest-preset";

/** dalbo's integration tests, tests/integration: the real binary, no coverage (slice-014). */
export default packageIntegrationConfig(import.meta.dirname);
