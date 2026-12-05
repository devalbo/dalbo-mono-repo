import { join } from "node:path";
import type { Context } from "../adapters/ports.ts";
import { CHECKS } from "../checks/registry.ts";
import type { CheckOutcome } from "../checks/types.ts";
import type { CheckName } from "../schemas/names.ts";
import { isFileException } from "../schemas/policy.ts";
import type { CheckResult } from "../schemas/result.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { findRoot, readManifest } from "./workspace.ts";

export interface RunCheckInput {
  /** The package's folder: where moon runs the task. */
  readonly dir: string;
  readonly check: CheckName;
}

export const resultPath = (dir: string, check: string): string =>
  join(dir, ".check", `${check}.json`);

/**
 * A whole-check exception: the check doesn't run, and its result says why. It's recorded as
 * skipped, never as a pass, so a verdict can't count a check that never ran.
 */
const EXCEPTED: CheckOutcome = { status: "skipped", counts: {}, reports: [] };

/**
 * Runs one check in one package, applying the package's reasoned exceptions, and writes the
 * result to `.check/<check>.json`, which the runner caches as the task's output.
 */
export const runCheck = async (
  ctx: Context,
  input: RunCheckInput,
): Promise<CommandResult<CheckResult>> => {
  const root = await findRoot(ctx, input.dir);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${input.dir}`);
  }
  const manifest = await readManifest(ctx, input.dir);
  if (!manifest.success) {
    return manifest;
  }
  const check = CHECKS[input.check];
  const exceptions = manifest.data.check.except.filter((e) => e.check === input.check);
  const fileExceptions = exceptions.filter((e) => isFileException(e));
  const wholeCheck = exceptions.find((e) => e.files === undefined);
  if (fileExceptions.length > 0 && !check.takesFileExceptions) {
    return failed(
      "MANIFEST_INVALID",
      `${manifest.data.name}: "${input.check}" takes no file exceptions; except the whole check, with a why`,
    );
  }

  const started = ctx.now();
  const outcome =
    wholeCheck === undefined
      ? await check.run(ctx, { dir: input.dir, root, manifest: manifest.data, fileExceptions })
      : EXCEPTED;
  const result: CheckResult = {
    check: input.check,
    package: manifest.data.name,
    status: outcome.status,
    durationMs: Math.round(ctx.now() - started),
    counts: { ...outcome.counts },
    exceptionsApplied: wholeCheck === undefined ? fileExceptions : [wholeCheck],
    reports: [...outcome.reports],
  };
  await ctx.files.writeText(
    resultPath(input.dir, input.check),
    `${JSON.stringify(result, null, 2)}\n`,
  );
  return succeeded(result);
};
