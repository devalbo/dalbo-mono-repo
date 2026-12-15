import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The command line's brands, in a module of their own so a run's recording (`src/recording/`) reads
 * them without loading the CLI that runs it.
 */

/** One word of the command line, as the shell gave it. */
export const cliWordSchema = defaultBranded("CliWord", z.string()).schema();
export type CliWord = Inferred<typeof cliWordSchema>;

/** The usage, as `help` prints it. */
export const usageSchema = defaultBranded("Usage", z.string().min(1)).schema();
export type Usage = Inferred<typeof usageSchema>;
