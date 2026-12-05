import type { Context } from "../adapters/ports.ts";
import type { PackageName } from "../schemas/names.ts";
import type { CheckException } from "../schemas/policy.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { findRoot, listProjects, readManifest } from "./workspace.ts";

export interface PackageException {
  readonly package: PackageName;
  readonly exception: CheckException;
}

/** Every package's exceptions in one list: kept in each package, reviewed in one place. */
export const exceptions = async (
  ctx: Context,
  from: string,
): Promise<CommandResult<readonly PackageException[]>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  const all: PackageException[] = [];
  for (const project of await listProjects(ctx, root)) {
    const manifest = await readManifest(ctx, project.root);
    if (!manifest.success) {
      return manifest;
    }
    for (const exception of manifest.data.check.except) {
      all.push({ package: manifest.data.name, exception });
    }
  }
  return succeeded(all);
};
