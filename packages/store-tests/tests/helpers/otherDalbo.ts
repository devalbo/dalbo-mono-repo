import { type FilePath, filePathSchema } from "dalbo-facts";
import { join } from "node:path";
import { otherRunning, type RealStore } from "dalbo-facts/shared-test";

/** Another dalbo on the store in `top`, opened as a command opens it. */
export const otherDalboIn = (top: FilePath, store: RealStore): ReturnType<typeof otherRunning> =>
  otherRunning(filePathSchema.parse(join(import.meta.dirname, "otherDalboMain.ts")), top, store);
