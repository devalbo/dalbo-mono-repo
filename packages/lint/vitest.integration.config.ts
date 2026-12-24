import { packageIntegrationConfig } from "dalbo-vitest-preset";

/** The real oxlint over the fixture, tests/integration: no coverage (slice-023a). */
export default packageIntegrationConfig(import.meta.dirname);
