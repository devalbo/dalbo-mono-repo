import { countMatches, runTool } from "./tools.ts";
import type { Check } from "./types.ts";

/** oxfmt --check over the whole repo, run once from the root project; it never writes files. */
export const format: Check = {
  name: "format",
  takesFileExceptions: false,
  run: async (ctx, pkg) => {
    const output = await runTool(ctx, pkg, "oxfmt", [
      "--check",
      "--ignore-path",
      ".gitignore",
      "--ignore-path",
      ".oxfmtignore",
    ]);
    const unformatted = countMatches(output.stdout, /^\S.* \(\d+m?s\)$/gmu);
    return { status: output.code === 0 ? "pass" : "fail", counts: { unformatted }, reports: [] };
  },
};
