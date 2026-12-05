import type { Context } from "../adapters/ports.ts";
import type { CheckName } from "../schemas/names.ts";
import type { FileException, PackageManifest } from "../schemas/policy.ts";
import type { CheckStatus } from "../schemas/result.ts";

/** The package a check runs in, as runCheck has found and parsed it. */
export interface PackageUnderCheck {
  readonly dir: string;
  readonly root: string;
  readonly manifest: PackageManifest;
  /** This check's file-scoped exceptions from the package's policy. */
  readonly fileExceptions: readonly FileException[];
}

/** What a check found; runCheck adds the names, timing and exceptions to make a CheckResult. */
export interface CheckOutcome {
  readonly status: CheckStatus;
  readonly counts: Readonly<Record<string, number>>;
  /** Paths (relative to the package) of the tool's own reports. */
  readonly reports: readonly string[];
}

export interface Check {
  readonly name: CheckName;
  /** Whether an exception may name files (coverage, lint) or only cover the whole check. */
  readonly takesFileExceptions: boolean;
  readonly run: (ctx: Context, pkg: PackageUnderCheck) => Promise<CheckOutcome>;
}
