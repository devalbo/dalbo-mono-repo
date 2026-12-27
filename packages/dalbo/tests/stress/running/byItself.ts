import { spawn } from "node:child_process";
import { once } from "node:events";
import { type FilePath, type FileText, fileTextSchema } from "dalbo-facts";
import { envIn } from "#tests/helpers/realDalbo.ts";

/** A script of the stress cases' own, run by a process of its own, since Evolu keeps an author's database for as long as one lives (slice-031e). */

/** The script, the workspace whose store it's at, and the rest of its words. */
export type Script = readonly [
  script: FilePath,
  workspace: FilePath,
  ...words: readonly FileText[],
];

/** What it prints, `told` of each part as it comes. What it says on stderr is seen; one that fails is a fault of the test. */
export const printedBy = async (
  [script, workspace, ...words]: Script,
  told: () => Promise<void>,
): Promise<FileText> => {
  const running = spawn(process.execPath, [script, workspace, ...words], {
    env: envIn(workspace, {}),
    stdio: ["ignore", "pipe", "inherit"],
  });
  const ended = once(running, "close");
  const parts: FileText[] = [];
  for await (const part of running.stdout.setEncoding("utf8")) {
    parts.push(fileTextSchema.parse(part));
    await told();
  }
  await ended;
  if (running.exitCode !== 0) throw new Error(`${script} failed: what it said is above`);
  return fileTextSchema.parse(parts.join(""));
};
