import { everyPackageConfig } from "dalbo-vitest-preset";

/** The repo's own config, of a planted repo: every package's unit tests in one run (slice-040b). */
export default everyPackageConfig(String(process.env.PLANTED_ROOT));
