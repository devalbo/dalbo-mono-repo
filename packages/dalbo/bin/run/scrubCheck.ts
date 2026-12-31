// Looks for secrets where one might be kept, three ways (its judging is in src/secrets/). It prints
// where each is and its kind, never what it holds:
//
// - `--repo [--allowed <list>]`, the secrets scan, a task in `pnpm check` (slice-024): every file git
//   has or would add, but the archives, stopping on each match no row of the list allows. With `--json`, how many of
//   each kind each file has, as every checker's result (slice-023h).
// - `--row <file>:<line> --allowed <list>`: the row to fill in, once devalbo has accepted the line.
// - `[<export zip>] [--pending <file>…] [--text <file>…]` (slice-012a, Design 4): the files it's named
//   and those beside a pending file named from it (slice-033a); the rows read by kind and by file, and each the scrubber would change.
//
// Exits 0 when it read and has nothing to say against it, 1 when it has, 2 when it can't read what it
// was given, or was given nothing. Run from the repo's root.
import { type CheckExit, type ShownWords, shownWords, withoutJson } from "dalbo-brands";
import { writeReport } from "dalbo-brands/print-report";
import { readFileSync } from "node:fs";
import { lstat, readdir, readFile, readlink } from "node:fs/promises";
import { type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { readAtOf } from "dalbo-version-control";
import { gitAsked } from "#src/adapters/git/git.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";
import { tellsItsTimes } from "#src/adapters/timings/ownTimes.ts";
import { timingOn } from "#src/adapters/timings/timings.ts";
import { cliWordSchema } from "#src/cli/words.ts";
import { checkOf, exitOf, type Given } from "#src/secrets/check.ts";
import { pendingGiven } from "#src/secrets/pendingBeside.ts";
import { type Asked, askedOf, USAGE } from "#src/secrets/scan/asked.ts";
import { type FilePorts, readAsCommitted } from "#src/secrets/scan/committed.ts";
import { repoScan } from "#src/secrets/scan/repo.ts";
import { rowsAt } from "#src/secrets/scan/row.ts";

tellsItsTimes(process.env);

const { workingFolder } = gitAsked(timingOn(() => performance.now()).processes(nodeProcesses));

/** The repo's files, from its root, where this is run. */
const listed = async (): Promise<readonly FilePath[] | null> => {
  try {
    const files = await workingFolder.files(filePathSchema.parse(process.cwd()));
    return files;
  } catch {
    return null;
  }
};

/** Gone is not found, and nothing else. */
const isNotFound = (error: unknown): boolean =>
  error instanceof Error && "code" in error && error.code === "ENOENT";

/** A failure as the scan reads it: gone is not found, and nothing else. */
const failed = (error: unknown): "gone" | "failed" => (isNotFound(error) ? "gone" : "failed");

/** Each read through Node, `lstat` first so a link is never followed (A4). */
const nodeFiles: FilePorts = {
  look: async (path) => {
    try {
      const stats = await lstat(path);
      return stats.isSymbolicLink() ? "link" : "file";
    } catch (error) {
      return failed(error);
    }
  },
  text: async (path) => {
    try {
      const contents = await readFile(path, "utf8");
      return { is: "read", text: fileTextSchema.parse(contents) };
    } catch (error) {
      return { is: failed(error) };
    }
  },
  target: async (path) => {
    try {
      const target = await readlink(path);
      return { is: "read", text: fileTextSchema.parse(target) };
    } catch (error) {
      return { is: failed(error) };
    }
  },
};

/** A file read as git commits it: a link as its target's path (A4). */
const read = readAsCommitted(nodeFiles);

/** A folder's names; none when it can't be listed, so what was named in it can't be read. */
const namesIn = async (folder: FilePath): Promise<readonly FilePath[]> => {
  const names = await readdir(folder).catch(() => []);
  return names.map((name) => filePathSchema.parse(name));
};

/** A file's text, or null when it can't be read. */
const given = (file: FilePath): Given => {
  try {
    return { file, text: fileTextSchema.parse(readFileSync(file, "utf8")) };
  } catch {
    return { file, text: null };
  }
};

/** An export's bytes, or null when it can't be read. */
const zipAt = (path: FilePath): Uint8Array | null => {
  try {
    return readFileSync(path);
  } catch {
    return null;
  }
};

/** The pending files never held still. */
const CHANGING = shownWords(
  "scrubCheck: the pending files kept changing while they were read: run it again",
);

/** The lines on a stream, or nothing at all for none. */
const write = (stream: NodeJS.WritableStream, lines: readonly ShownWords[]): void => {
  if (lines.length > 0) stream.write(`${lines.join("\n")}\n`);
};

/** What it says, on stdout, or on stderr when it couldn't look; and its exit. */
const answer = (lines: readonly ShownWords[], exit: CheckExit): void => {
  write(exit === 2 ? process.stderr : process.stdout, lines);
  process.exitCode = exit;
};

const files = async ({ zip, pending, texts }: Extract<Asked, { is: "files" }>): Promise<void> => {
  const bytes = zip === null ? null : zipAt(zip);
  if (zip !== null && bytes === null) {
    answer([shownWords(`scrubCheck: ${zip} can't be read`)], 2);
    return;
  }
  const waiting = await pendingGiven({ names: namesIn, text: nodeFiles.text }, pending);
  if (waiting === "changing") {
    answer([CHANGING], 2);
    return;
  }
  const checked = checkOf(
    bytes,
    waiting,
    texts.map((file) => given(file)),
  );
  answer(
    checked.is === "refused" ? [shownWords(`scrubCheck: ${checked.why}`)] : checked.lines,
    exitOf(checked),
  );
};

const { json, rest } = withoutJson(process.argv.slice(2).map((word) => cliWordSchema.parse(word)));
const asked = askedOf(rest, json);
if (asked.is === "files") {
  await files(asked);
} else if (asked.is === "wrong") {
  answer([shownWords(USAGE)], 2);
} else if (asked.is === "repo") {
  const report = await repoScan({ listed, read }, asked.list);
  if (json)
    await writeReport(json, report, {
      checker: "secrets-scan",
      measuredBy: [],
      readAt: readAtOf(workingFolder),
      root: process.cwd(),
    });
  else answer(report.lines, report.exit);
} else {
  // The rows alone on stdout, to paste or pipe; every other word on stderr (A2, 4).
  const { rows, words, exit } = await rowsAt({ read }, asked.place, asked.list);
  write(process.stdout, rows);
  write(process.stderr, words);
  process.exitCode = exit;
}
