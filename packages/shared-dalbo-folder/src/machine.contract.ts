import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/** slice-031h's shapes that every project's checks have to agree on, moved here with slice-031h2: whose a suite is, how many workers, and how many there are. */

/**
 * Under the person's home: what every project on this machine shares, whichever dalbo each has (devalbo, 2026-12-24: "across multiple
 * projects, we might need a shared .dalbo folder"). **Nothing in it is deleted by hand while any suite runs:** it would give that suite's workers out again. A record that's broken is put right by `pnpm workers:reset` (slice-031h6).
 */
export const MACHINE_FOLDER = ".dalbo/machine";
/** Under the home too, and never in the folder above: what the machine's owner sets by hand. */
export const MACHINE_SETTINGS_FILE = ".dalbo/settings.json";

/** A project, all its worktrees together: written in its own file, so the pool asks git nothing. */
export const poolWorkspaceSchema = defaultBranded(
  "PoolWorkspace",
  z.string().regex(/^[a-z0-9][a-z0-9._-]*$/u),
).schema();

/** How many workers a suite has. */
export const workersSchema = counted("workers, one or more", z.number().int().positive());
export type Workers = Inferred<typeof workersSchema>;

/**
 * The machine's: how big the pool is, from the cores the machine says it has. Never a repo's: two projects with two sizes would each
 * think the pool another size. With no file, 95. A file that's wrong fails the run, naming its whole path, as nobody in another
 * project will know of it.
 */
export const machineSettingsSchema = z.strictObject({
  pool: z.strictObject({
    /** The pool's size, of the machine's cores, rounded down, and never under 1. */
    coresPercent: counted("a share of the cores", z.number().int().min(10).max(100)),
    /**
     * The most workers the pool ever holds, whatever the share comes to: the smaller of the two is its size. Left out, there's no
     * such limit (devalbo, 2026-12-24: "even if i have 14 cores, i can give dalbo an upper limit anyway").
     */
    maxCoresAllowed: counted("cores, one or more", z.number().int().positive()).optional(),
    /** The most any one suite may have, so a long one leaves some for the rest (slice-031h4). Left out, `PERCENT_PER_SUITE_UNSET`. */
    maxWorkersPerSuite: workersSchema.optional(),
  }),
});
export type MachineSettings = Inferred<typeof machineSettingsSchema>;
