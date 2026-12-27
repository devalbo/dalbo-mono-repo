import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { trendRun } from "#src/counts/trendCommand.ts";

/** `pnpm counts:trend <folder> [--between <commit> <commit>]` (src/counts/trendCommand.ts). */

const { exit, lines } = trendRun(process.argv.slice(2), {
  namesIn: (...folders) => {
    const at = join(...folders);
    return existsSync(at) ? readdirSync(at).map((name) => filePathSchema.parse(name)) : null;
  },
  read: (...path) => fileTextSchema.parse(readFileSync(join(...path), "utf8")),
});
const said = `${lines.join("\n")}\n`;
if (exit === 0) process.stdout.write(said);
else process.stderr.write(said);
process.exitCode = exit;
