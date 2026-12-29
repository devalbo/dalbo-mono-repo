import { packageConfig } from "dalbo-vitest-preset";

/** No code of its own today; coverage holds whatever is put in `src/` later (slice-023f, Design 3). A run that finds no test fails (item 397). */
export default packageConfig(import.meta.dirname);
