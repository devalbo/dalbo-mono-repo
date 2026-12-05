import type { PackageUnderCheck } from "../../../src/checks/types.ts";
import type { FileException } from "../../../src/schemas/policy.ts";
import { packageManifestSchema } from "../../../src/schemas/policy.ts";

/** packages/p in a workspace at /repo, with these file exceptions and coverage minimum. */
export const pkgUnderCheck = (
  fileExceptions: readonly FileException[] = [],
  coverageMinimum = 100,
): PackageUnderCheck => ({
  dir: "/repo/packages/p",
  root: "/repo",
  manifest: packageManifestSchema.parse({ name: "@x/p", check: { coverageMinimum } }),
  fileExceptions,
});
