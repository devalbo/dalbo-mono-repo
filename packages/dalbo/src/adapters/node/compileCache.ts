import type { getCompileCacheDir } from "node:module";
import { type CompileCacheState, compileCacheSchema } from "../compileCache.contract.ts";

/** Whether Node has its compile cache on, by the folder it says: turned on, by dalbo or the shell, not that it was read. */
export const compileCacheState = (
  folder: ReturnType<typeof getCompileCacheDir>,
): CompileCacheState => compileCacheSchema.parse(folder === undefined ? "off" : "on");
