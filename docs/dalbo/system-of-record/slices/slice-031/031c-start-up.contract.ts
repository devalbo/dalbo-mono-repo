import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-031c's contract, as code, to be `compileCache.contract.ts` in
 * `packages/dalbo/src/adapters/`, beside the timings that say it: Node's compile cache turned on by each of dalbo's bins before it loads
 * anything else. Its meanings are in 031c-start-up.contract.md. The build's own file
 * (`bin/run/compileCache.ts`) imports `node:` alone, never zod or this: what it loads isn't cached.
 */

/** Whether the cache is on, as `DALBO_TIMINGS` says it; off is never an error. */
export const compileCacheSchema = z.enum(["on", "off"]).brand("CompileCacheState");
export type CompileCacheState = Inferred<typeof compileCacheSchema>;

/** Turns it on at `node_modules/.cache/dalbo` in dalbo's own package. Never throws, and prints nothing. */
export type CompileCacheOn = () => void;
