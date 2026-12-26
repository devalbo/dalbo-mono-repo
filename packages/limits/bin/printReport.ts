import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { type AsksGit, printedAsJson, printedInWords, shownWords, withoutJson } from "dalbo-brands";
import type { ResultFrom } from "dalbo-brands";
import { z } from "zod";
import { type CheckReport, folderPathSchema } from "#src/report.ts";

/** A checker's report, printed, and its exit: in words, or with `--json` as its result (slice-023h). `lint`'s programs use it too. */

const gitIn =
  (root: ReturnType<typeof resolve>): AsksGit =>
  (question) => {
    const { status, stdout } = spawnSync("git", question.split(" "), {
      cwd: root,
      encoding: "utf8",
      maxBuffer: Number.POSITIVE_INFINITY,
    });
    return status === 0 ? shownWords(stdout) : null;
  };

const versionSchema = z.object({ version: z.string() });
/** `oxlint 1.98.0`: a tool a count can move with, by the folder its `node_modules` is in. */
export const toolIn = (folder: URL, tool: "oxlint" | "vite" | "oxc-parser" | "linkinator") => {
  const manifest = readFileSync(new URL(`node_modules/${tool}/package.json`, folder), "utf8");
  return `${tool} ${versionSchema.parse(JSON.parse(manifest)).version}`;
};

/** The checker run on its own words, then printed. Its first word is the root, the working folder where there's none. */
export const printReport = async (
  { checker, measuredBy }: Pick<ResultFrom, "checker" | "measuredBy">,
  run: (argv: Readonly<typeof process.argv>) => CheckReport | Promise<CheckReport>,
): Promise<void> => {
  const { json, rest } = withoutJson(process.argv.slice(2));
  const report = await run(rest);
  // Whole seconds, as the shape has it.
  const countedAt = new Date().toISOString().replace(/\.\d+Z$/u, "Z");
  const git = gitIn(resolve(folderPathSchema.parse(rest[0] ?? ".")));
  const { exit, stdout, stderr } = json
    ? printedAsJson(report, { checker, measuredBy, countedAt, git })
    : printedInWords(report);
  process.stdout.write(stdout);
  process.stderr.write(stderr);
  process.exitCode = exit;
};
