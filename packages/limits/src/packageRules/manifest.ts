import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { packageNameSchema } from "#src/limitsApproved/check.ts";

/** What package-rules reads of a package.json: its name, and what it depends on. */

/** A dependency's version, or where it's from. */
export const rangeSchema = defaultBranded("DependencyRange", z.string().min(1)).schema();
export type DependencyRange = Inferred<typeof rangeSchema>;

const listedSchema = z.record(packageNameSchema, rangeSchema).default({});
export type Listed = Inferred<typeof listedSchema>;

/** As much of a package.json as says what it depends on. */
export const manifestSchema = z.looseObject({
  name: packageNameSchema,
  dependencies: listedSchema,
  optionalDependencies: listedSchema,
  peerDependencies: listedSchema,
  devDependencies: listedSchema,
});
export type Manifest = Inferred<typeof manifestSchema>;

/** The one range that takes a package of this repo as it is here. */
export const HERE = "workspace:*";

/** A range that takes a package from this repo, whatever its name. */
export const LOCAL = /^(?:workspace|link|file|portal):/u;
