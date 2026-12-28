import { execFile, spawnSync } from "node:child_process";
import {
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { checkExitSchema, defaultBranded, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { z } from "zod";
import { type Checker, CHECKERS } from "#src/checkers/checkers.ts";
import { keepRun, type Ran } from "#src/counts/keepCommand.ts";

/** `pnpm counts:keep <folder>` (src/counts/keepCommand.ts), run in the repo whose commit it is. */

const ROOT = process.cwd();
const FOLDER = resolve(process.argv[2] ?? ".");
const textAt = (path: ReturnType<typeof join>): FileText | null =>
  existsSync(path) ? fileTextSchema.parse(readFileSync(path, "utf8")) : null;
const readText = (file: FilePath) => textAt(join(ROOT, file));

/** The folder `tests-kept` keeps its own records in: here only its counts are wanted, so it's one of its own, gone once it has ended. */
const ownFolderOf = ({ root }: Checker) =>
  root === "word-after-its-folder" ? [mkdtempSync(join(tmpdir(), "dalbo-counts-"))] : [];

const run = (checker: Checker) =>
  new Promise<Ran>((done) => {
    const own = ownFolderOf(checker);
    const words = checker.root === "cwd" ? [] : [...own, ROOT];
    execFile(
      process.execPath,
      [join(ROOT, checker.program), ...checker.args, ...words, "--json"],
      { cwd: ROOT, encoding: "utf8", maxBuffer: Number.POSITIVE_INFINITY },
      (error, stdout, stderr) => {
        for (const folder of own) rmSync(folder, { recursive: true, force: true });
        const exit = checkExitSchema
          .nullable()
          .catch(null)
          .parse(error === null ? 0 : error.code);
        done({ exit, stdout: fileTextSchema.parse(stdout), stderr: fileTextSchema.parse(stderr) });
      },
    );
  });

const manifestSchema = z.looseObject({
  name: defaultBranded("CountedPackageName", z.string()).schema(),
});
const nameIn = (path: ReturnType<typeof join>) => {
  const text = readFileSync(path, "utf8");
  return shownWords(manifestSchema.parse(JSON.parse(text)).name);
};
const fileOf = (commit: FilePath, checker: Checker["checker"]) =>
  join(FOLDER, commit, `${checker}.json`);

const { exit, lines } = await keepRun(process.argv.slice(2), CHECKERS, {
  head: () => {
    const { status, stdout } = spawnSync("git", ["rev-parse", "HEAD"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    return status === 0 ? shownWords(stdout) : null;
  },
  isHere: ({ program }) => existsSync(join(ROOT, program)),
  run,
  kept: (commit, checker) => textAt(fileOf(filePathSchema.parse(commit), checker)),
  keep: ({ commit, checker }, text) => {
    const file = fileOf(filePathSchema.parse(commit), checker);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text, { flag: "wx" });
  },
  readText,
  packages: () =>
    globSync("packages/*/package.json", { cwd: ROOT }).map((path) => ({
      folder: filePathSchema.parse(dirname(path)),
      name: nameIn(join(ROOT, path)),
    })),
});
process.stdout.write(`${lines.join("\n")}\n`);
process.exitCode = exit;
