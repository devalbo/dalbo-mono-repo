import { join } from "node:path";
import type { Context, ProcessOutput } from "../adapters/ports.ts";
import type { PackageUnderCheck } from "./types.ts";

/** A tool's binary: the package's own install first, then the workspace root's. */
export const toolPath = async (
  ctx: Context,
  pkg: PackageUnderCheck,
  tool: string,
): Promise<string> => {
  const local = join(pkg.dir, "node_modules", ".bin", tool);
  return (await ctx.files.exists(local)) ? local : join(pkg.root, "node_modules", ".bin", tool);
};

/** Runs a tool in the package and hands back what it printed, without showing it. */
export const runToolSilently = async (
  ctx: Context,
  pkg: PackageUnderCheck,
  tool: string,
  args: readonly string[],
): Promise<ProcessOutput> => ctx.processes.run(await toolPath(ctx, pkg, tool), args, pkg.dir);

/** Runs a tool in the package and shows what it printed, so a failure reads in place. */
export const runTool = async (
  ctx: Context,
  pkg: PackageUnderCheck,
  tool: string,
  args: readonly string[],
): Promise<ProcessOutput> => {
  const output = await runToolSilently(ctx, pkg, tool, args);
  const printed = `${output.stdout}${output.stderr}`.trimEnd();
  if (printed !== "") {
    ctx.print(printed);
  }
  return output;
};

export const countMatches = (text: string, pattern: RegExp): number =>
  [...text.matchAll(pattern)].length;
