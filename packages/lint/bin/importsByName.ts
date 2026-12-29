import { spawnSync, type SpawnSyncOptionsWithStringEncoding } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { type FileText, fileTextSchema, folderPathSchema, repoPathSchema } from "dalbo-limits";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { type ByNamePorts, byNameRun, type Conflict } from "#src/imports/command.ts";
import { movedFrom, placesOf, renamesPrintedSchema } from "#src/imports/versions.ts";

/** `pnpm imports:by-name [--settle]` (src/imports/command.ts), over the repo it's in. */

const ROOT = folderPathSchema.parse(join(import.meta.dirname, "..", "..", ".."));
const OXFMT = join(ROOT, "node_modules", ".bin", "oxfmt");
const { listPaths, readText } = nodePortsAt(ROOT);
const IN_FULL: SpawnSyncOptionsWithStringEncoding = {
  cwd: ROOT,
  encoding: "utf8",
  maxBuffer: Number.POSITIVE_INFINITY,
};

const stop = (why: ReturnType<typeof join>): never => {
  process.stderr.write(`✗ ${why}\n`);
  return process.exit(2);
};

type Words = Readonly<Parameters<typeof join>>;
const git = (...words: Words) => spawnSync("git", words, IN_FULL);
/** What git printed; its own words, and an end to it, where it couldn't. */
const printed = (...words: Words) => {
  const { status, stdout, stderr } = git(...words);
  return status === 0 ? stdout : stop(`git ${words.join(" ")} failed: ${stderr.trim()}`);
};

/** A side's own moves since the two parted. */
const movesTo = (base: Words[number], side: Words[number]) =>
  movedFrom(
    renamesPrintedSchema.parse(
      printed("diff", "-M", "--diff-filter=R", "--name-status", "-z", base, side),
    ),
  );

/** A file's text in one of the three git keeps of it; null where that side has none. */
const stageOf = (stage: 1 | 2 | 3, file: Words[number]): FileText | null => {
  const { status, stdout } = git("show", `:${String(stage)}:${file}`);
  return status === 0 ? fileTextSchema.parse(stdout) : null;
};

const conflicts = (): readonly Conflict[] | null => {
  if (git("rev-parse", "--quiet", "--verify", "MERGE_HEAD").status !== 0) return null;
  const base = printed("merge-base", "HEAD", "MERGE_HEAD").trim();
  const [ours, theirs] = [movesTo(base, "HEAD"), movesTo(base, "MERGE_HEAD")];
  return printed("diff", "--name-only", "--diff-filter=U", "-z")
    .split("\0")
    .filter((path) => /\.m?ts$/u.test(path))
    .map((path) => {
      const file = repoPathSchema.parse(path);
      const at = placesOf(file, ours, theirs);
      const [was, mine, other] = [stageOf(1, path), stageOf(2, path), stageOf(3, path)];
      return {
        file,
        versions:
          was === null || mine === null || other === null
            ? null
            : {
                base: { path: at.base, text: was },
                ours: { path: at.ours, text: mine },
                theirs: { path: at.theirs, text: other },
              },
      };
    });
};

const mergedIn = (texts: Readonly<Record<"ours" | "base" | "theirs", FileText>>) => {
  const folder = mkdtempSync(join(tmpdir(), "dalbo-settle-"));
  try {
    const files = [texts.ours, texts.base, texts.theirs].map((text, at) => {
      const path = join(folder, String(at));
      writeFileSync(path, text);
      return path;
    });
    const labels = ["-L", "HEAD", "-L", "before", "-L", "MERGE_HEAD"];
    return git("merge-file", "-p", ...labels, ...files);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};
/** git's own `merge-file`: it ends with how many conflicts are left, and past 127 where it couldn't. */
const mergeFile: ByNamePorts["mergeFile"] = (ours, base, theirs) => {
  const { status, stdout, stderr } = mergedIn({ ours, base, theirs });
  if (status === null || status > 127) return stop(`git merge-file failed: ${stderr}`);
  const text = fileTextSchema.parse(stdout);
  return status === 0 ? { is: "settled", text } : { is: "still-in-conflict", text };
};

const { exit, lines } = await byNameRun(process.argv.slice(2), {
  listPaths,
  readText,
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
  conflicts,
  mergeFile,
  add: (file) => {
    printed("add", "--", file);
  },
});
const said = `${lines.join("\n")}\n`;
if (exit === 0) process.stdout.write(said);
else process.stderr.write(said);
process.exitCode = exit;
