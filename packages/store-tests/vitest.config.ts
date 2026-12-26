import { packageConfig } from "dalbo-vitest-preset";
import { mergeConfig } from "vitest/config";

/** No code of its own today, so no unit test; coverage holds whatever is put in `src/` later (slice-023f, Design 3). */
export default mergeConfig(packageConfig(import.meta.dirname), { test: { passWithNoTests: true } });
