import { z } from "zod";
import { checkNameSchema, packageNameSchema } from "./names.ts";

/**
 * One way a package differs from its kind's checks. It must say why: an exception nobody can
 * explain is the debt a check exists to stop.
 */
export const checkExceptionSchema = z.strictObject({
  check: checkNameSchema,
  files: z.array(z.string().min(1)).min(1).optional(),
  why: z.string().trim().min(1, "an exception needs a why"),
});
export type CheckException = z.infer<typeof checkExceptionSchema>;

/** An exception that names files, so a check can leave just those out. */
export type FileException = CheckException & { readonly files: readonly string[] };

export const isFileException = (exception: CheckException): exception is FileException =>
  exception.files !== undefined;

export const DEFAULT_COVERAGE_MINIMUM = 100;

/** A package's `"check"` key: only how it differs from its kind. Every field is optional. */
export const packagePolicySchema = z.strictObject({
  except: z.array(checkExceptionSchema).default([]),
  coverageMinimum: z.number().min(0).max(100).default(DEFAULT_COVERAGE_MINIMUM),
});
export type PackagePolicy = z.infer<typeof packagePolicySchema>;

/** The parts of a package.json dalbo reads. Other keys are the package manager's business. */
export const packageManifestSchema = z.object({
  name: packageNameSchema,
  check: packagePolicySchema.default({ except: [], coverageMinimum: DEFAULT_COVERAGE_MINIMUM }),
});
export type PackageManifest = z.infer<typeof packageManifestSchema>;
