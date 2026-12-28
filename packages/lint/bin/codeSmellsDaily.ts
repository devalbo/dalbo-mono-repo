import { spawnSync } from "node:child_process";
import { commitSchema } from "dalbo-facts";
import { fileTextSchema } from "dalbo-limits";
import type { Argv } from "#src/codeSmells/asked.ts";
import { codeSmellsDaily, LOG_ARGS, logTextSchema } from "../src/codeSmells/daily/command.ts";

/** The dailies' part for the smells, `node packages/lint/bin/codeSmellsDaily.ts` (src/codeSmells/daily/), read only. */

const git = (...args: Argv) => {
  const { status, stdout } = spawnSync("git", args, {
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  return status === 0 ? stdout : null;
};

const { exit, lines } = codeSmellsDaily(process.argv.slice(2), {
  head: () => commitSchema.nullable().parse(git("rev-parse", "HEAD")?.trim() ?? null),
  logSince: (since) =>
    logTextSchema
      .nullable()
      .parse(git(...LOG_ARGS, since === null ? "HEAD" : `${since}..HEAD`, "--")),
  textAt: (commit, path) =>
    fileTextSchema.nullable().parse(git("show", `${String(commit)}:${path}`)),
});
for (const line of lines) process.stdout.write(`${line}\n`);
process.exitCode = exit;
