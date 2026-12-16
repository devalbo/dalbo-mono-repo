import { packageConfig } from "dalbo-vitest-preset";
import { mergeConfig } from "vitest/config";

/**
 * dalbo's unit tests, tests/unit, with coverage held at 100% (slice-014; the preset's README); its
 * workers given `node:vfs`, experimental on Node 26, for the rebuild's stops in memory (slice-022a,
 * Design 2), its warning silenced here alone. No other run, and no other package, takes the flag.
 */
export default mergeConfig(packageConfig(import.meta.dirname), {
  test: { execArgv: ["--experimental-vfs", "--disable-warning=ExperimentalWarning"] },
});
