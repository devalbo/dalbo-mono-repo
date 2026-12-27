import type { FilePath } from "dalbo-facts";
import { join } from "node:path";
import { otherRunning, type RealStore } from "dalbo-facts/shared-test";

/** Another dalbo on the store in `top`, opened as a command opens it. */
export const otherDalboIn = (top: FilePath, store: RealStore) =>
  otherRunning(join(import.meta.dirname, "otherDalboMain.ts"), top, store);
