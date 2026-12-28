import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * Node's compile cache, turned on by each of dalbo's bins before it loads anything else (slice-031c), and said with
 * dalbo's timings. `bin/run/compileCache.ts` takes its type from here and loads nothing of it: what it loads isn't cached.
 */

/** Whether the cache is on, as `DALBO_TIMINGS` says it; off is never an error. */
export const compileCacheSchema = z.enum(["on", "off"]).brand("CompileCacheState");
export type CompileCacheState = Inferred<typeof compileCacheSchema>;

/** Turns it on at `node_modules/.cache/dalbo` in dalbo's own package. Never throws, and prints nothing. */
export type CompileCacheOn = () => void;
