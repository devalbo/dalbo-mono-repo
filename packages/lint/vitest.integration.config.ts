import { packageIntegrationConfig } from "dalbo-vitest-preset";

/** The real tools over the fixtures, tests/integration: no coverage (slice-023a). */
export default packageIntegrationConfig(import.meta.dirname);
