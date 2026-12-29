import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { folderPathSchema } from "dalbo-limits";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { todayAsked } from "#src/counts/today/asked.ts";
import { listsTodayRun } from "#src/counts/today/command.ts";
import { checkerRun, packagesAt } from "./checkerRun.ts";
import { OWN_LISTS } from "./ownLists.ts";

/** `pnpm lists:today [--raise <list> …] [<root>]` (src/counts/today/command.ts). */

const argv = process.argv.slice(2);
const root = folderPathSchema.parse(resolve(todayAsked(argv)?.root ?? "."));
const OXFMT = join(import.meta.dirname, "..", "..", "..", "node_modules", ".bin", "oxfmt");

const { exit, lines } = await listsTodayRun(argv, {
  readText: nodePortsAt(root).readText,
  /** As the formatter has it, so a list brought down passes `format` as it is. Where that couldn't run, `format` says so. */
  write: (file, text) => {
    writeFileSync(join(root, file), text);
    spawnSync(OXFMT, [file], { cwd: root, stdio: "ignore" });
  },
  isHere: ({ program }) => existsSync(join(root, program)),
  run: checkerRun(root),
  packages: () => packagesAt(root),
  own: OWN_LISTS,
});
process.stdout.write(`${lines.join("\n")}\n`);
process.exitCode = exit;
