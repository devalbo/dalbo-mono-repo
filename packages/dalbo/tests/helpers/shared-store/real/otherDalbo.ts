import { join } from "node:path";
import { otherRunning } from "../otherProcess.ts";
import type { RealStore } from "../sharedStore.contract.ts";

/** Another dalbo on the store in `top`, opened as a command opens it. */
export const otherDalboIn = (top: string, store: RealStore) =>
  otherRunning(join(import.meta.dirname, "otherDalboMain.ts"), top, store);
