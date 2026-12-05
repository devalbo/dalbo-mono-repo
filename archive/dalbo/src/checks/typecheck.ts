import { join } from "node:path";
import type { Context } from "../adapters/ports.ts";
import { countMatches, runTool } from "./tools.ts";
import type { Check, PackageUnderCheck } from "./types.ts";

const isAstroApp = async (ctx: Context, pkg: PackageUnderCheck): Promise<boolean> =>
  (await ctx.files.exists(join(pkg.dir, "astro.config.ts"))) ||
  (await ctx.files.exists(join(pkg.dir, "astro.config.mjs")));

/**
 * tsc over the package. An Astro app first generates its types (`astro sync`), and its `.astro`
 * files are checked through the content mapper, which runs code from node_modules and so needs
 * `--runExternalCode` (decision 0002).
 */
export const typecheck: Check = {
  name: "typecheck",
  takesFileExceptions: false,
  run: async (ctx, pkg) => {
    const astro = await isAstroApp(ctx, pkg);
    if (astro) {
      const sync = await runTool(ctx, pkg, "astro", ["sync"]);
      if (sync.code !== 0) {
        return { status: "fail", counts: { errors: 1 }, reports: [] };
      }
    }
    const tsc = await runTool(ctx, pkg, "tsc", [
      "--noEmit",
      "-p",
      ".",
      "--pretty",
      "false",
      ...(astro ? ["--runExternalCode"] : []),
    ]);
    const errors = countMatches(tsc.stdout, /error TS\d+/gu);
    return { status: tsc.code === 0 ? "pass" : "fail", counts: { errors }, reports: [] };
  },
};
