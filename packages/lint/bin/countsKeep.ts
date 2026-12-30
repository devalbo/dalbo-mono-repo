import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { type Checker, CHECKERS } from "#src/checkers/checkers.ts";
import { keepRun } from "#src/counts/keepCommand.ts";
import { checkerRun, packagesAt } from "./checkerRun.ts";
import { versions } from "./versions.ts";

/** `pnpm counts:keep <folder>` (src/counts/keepCommand.ts), run in the repo whose commit it is. */

const ROOT = process.cwd();
const FOLDER = resolve(process.argv[2] ?? ".");
const textAt = (path: ReturnType<typeof join>): FileText | null =>
  existsSync(path) ? fileTextSchema.parse(readFileSync(path, "utf8")) : null;
const readText = (file: FilePath) => textAt(join(ROOT, file));

const fileOf = (commit: FilePath, checker: Checker["checker"]) =>
  join(FOLDER, commit, `${checker}.json`);

const { exit, lines } = await keepRun(process.argv.slice(2), CHECKERS, {
  head: () => versions.folder.at(filePathSchema.parse(ROOT)),
  isHere: ({ program }) => existsSync(join(ROOT, program)),
  run: checkerRun(ROOT),
  kept: (commit, checker) => textAt(fileOf(filePathSchema.parse(commit), checker)),
  keep: ({ commit, checker }, text) => {
    const file = fileOf(filePathSchema.parse(commit), checker);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text, { flag: "wx" });
  },
  readText,
  packages: () => packagesAt(ROOT),
});
process.stdout.write(`${lines.join("\n")}\n`);
process.exitCode = exit;
