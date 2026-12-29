import { spawnSync, type SpawnSyncOptionsWithStringEncoding } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { fileTextSchema, folderPathSchema } from "dalbo-limits";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { askedOf } from "#src/imports/asked.ts";
import { byNameRun } from "#src/imports/command.ts";
import { conflicts } from "./versions.ts";

/** `pnpm imports:by-name [--settle]` (src/imports/command.ts), over the repo it's in. */

const ROOT = folderPathSchema.parse(join(import.meta.dirname, "..", "..", ".."));
const OXFMT = join(ROOT, "node_modules", ".bin", "oxfmt");
const IN_FULL: SpawnSyncOptionsWithStringEncoding = {
  cwd: ROOT,
  encoding: "utf8",
  maxBuffer: Number.POSITIVE_INFINITY,
};

const { exit, lines } = await byNameRun(process.argv.slice(2), {
  ...nodePortsAt(ROOT),
  ...askedOf(conflicts, filePathSchema.parse(ROOT)),
  writeText: (file, text) => {
    writeFileSync(join(ROOT, file), text);
  },
  format: (files) => {
    const { status, stderr } = spawnSync(OXFMT, files, IN_FULL);
    return status === 0 ? null : shownWords(`oxfmt ended ${String(status)}: ${stderr.trim()}`);
  },
  formatText: (file, text) => {
    const done = spawnSync(OXFMT, ["--stdin-filepath", file], { ...IN_FULL, input: text });
    return done.status === 0 ? fileTextSchema.parse(done.stdout) : text;
  },
});
const said = `${lines.join("\n")}\n`;
if (exit === 0) process.stdout.write(said);
else process.stderr.write(said);
process.exitCode = exit;
