import { packageIntegrationConfig } from "dalbo-vitest-preset";

/** The stores' tests together, tests/integration: real stores on disk, no coverage (slice-031b). */
export default packageIntegrationConfig(import.meta.dirname);
