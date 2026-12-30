import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { expect } from "vitest";
import type { FilePath } from "dalbo-facts";
import { filesOf } from "#src/facts/export/zip.ts";
import { dalbo, freshFolder } from "./realDalbo.ts";

/**
 * What slice-013a's checks read of the `commandRan` rows (cl-rv1's verification of slice-013a): the
 * rows as `facts export` gives them, as anyone outside dalbo would read them, by the columns the
 * data page names (`docs/guide/data/commands-run.md` on `records`). No schema of dalbo's is read, so
 * the checks hold however the rows are built.
 */

/** A row, its cells by column; an empty cell is none. */
export type RanRow = Readonly<Record<string, string>>;

/** One CSV line's cells, RFC 4180's quoting undone. */
const cellsOf = (line: string): readonly string[] => {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let at = 0; at < line.length; at += 1) {
    const char = line.charAt(at);
    if (quoted && char === '"' && line.charAt(at + 1) === '"') {
      cell += '"';
      at += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(cell);
      cell = "";
    } else {
      cell += char;
    }
  }
  return [...cells, cell];
};

/** A CSV's rows by its first line's columns. A quoted line's end isn't expected in these rows. */
export const rowsOfCsv = (text: string): readonly RanRow[] => {
  const [head = "", ...lines] = text.split("\r\n").filter((line) => line !== "");
  const columns = cellsOf(head);
  return lines.map((line) => {
    const cells = cellsOf(line);
    return Object.fromEntries(columns.map((column, at) => [column, cells[at] ?? ""]));
  });
};

/** The name each write that writes the readers' rows in is given, so its own row is told apart. */
const WRITTEN_IN = "written-in-by-";

/**
 * Each author's rows written in: a write by each (`slice add`, named for it), as a read's row reaches
 * the store at its author's next write (Design 24, amended 2026-12-14). Its own row is left out by
 * `ranIn`.
 */
export const writeIn = async (
  workspace: FilePath,
  authors: readonly string[],
  more: Readonly<Record<string, string>> = {},
): Promise<void> => {
  for (const author of authors) {
    const written = await dalbo(workspace, ["slice", "add", "--name", `${WRITTEN_IN}${author}`], {
      DALBO_AUTHOR: author,
      ...more,
    });
    expect(written.code, written.stdout + written.stderr).toBe(0);
  }
};

/**
 * Every `commandRan` row the workspace's store holds, through `facts export` as `devalbo`, to a zip
 * in a folder of its own, once `writtenBy`'s rows are written in (`writeIn`; none, to read the store
 * as it stands). The export's own row, a read's, isn't in its zip, nor are `writeIn`'s.
 */
export const ranIn = async (
  workspace: FilePath,
  more: Readonly<Record<string, string>> = {},
  writtenBy: readonly string[] = ["devalbo"],
): Promise<readonly RanRow[]> => {
  await writeIn(workspace, writtenBy, more);
  const folder = await freshFolder();
  const zip = join(folder, "rows.zip");
  const exported = await dalbo(workspace, ["facts", "export", zip], {
    DALBO_AUTHOR: "devalbo",
    ...more,
  });
  expect(exported.code, exported.stdout + exported.stderr).toBe(0);
  const contents = await readFile(zip);
  const read = filesOf(new Uint8Array(contents));
  if (read.is === "refused") throw new Error(`the export can't be read: ${read.why}`);
  const file = read.files.find(({ name }) => name === "commandRan.csv");
  if (file === undefined) throw new Error("the export has no commandRan.csv");
  return rowsOfCsv(new TextDecoder().decode(file.bytes)).filter(
    (row) => !(row["commandTyped"] ?? "").includes(WRITTEN_IN),
  );
};

/**
 * The command's words as `help` names them, each line of its usage: `slice add`, `facts copy`; a
 * group's heading (`dalbo slice: a piece of work`) names none (slice-016a, Design 6).
 */
export const commandsIn = (usage: string): readonly string[] =>
  usage
    .split("\n")
    .map((line) => /^\s*dalbo((?: [a-z][a-z-]*)+)(?= |$)/u.exec(line)?.[1]?.trim())
    .filter((name): name is string => name !== undefined);

/** The rows of the command named `name`, read as the words `help` gives it. */
export const rowsOf = (rows: readonly RanRow[], name: string): readonly RanRow[] =>
  rows.filter((row) => row["commandName"]?.replace(/^dalbo /u, "") === name);

/** The refusal's code a run printed first: `dalbo: CODE: …`, or none. */
export const codeOf = (stdout: string): string | null =>
  /^dalbo: ([A-Z][A-Z_]+):/mu.exec(stdout)?.[1] ?? null;

/** A file's git blob, as `git hash-object` gives it, worked out here so git isn't asked. */
export const gitBlobOf = (bytes: Uint8Array): string =>
  createHash("sha1")
    .update(`blob ${String(bytes.length)}\0`)
    .update(bytes)
    .digest("hex");

/** The files under `folders` whose path ends with `location`: where the output was kept. */
export const keptAt = async (
  folders: readonly FilePath[],
  location: string,
): Promise<readonly string[]> => {
  const found: string[] = [];
  for (const folder of folders) {
    const entries = await readdir(folder, { withFileTypes: true, recursive: true }).catch(() => []);
    for (const entry of entries) {
      const path = join(entry.parentPath, entry.name);
      if (entry.isFile() && (path === location || path.endsWith(`/${location}`))) found.push(path);
    }
  }
  return found;
};

/** What each command is given so it ends at once: the relay's port refused, rather than served. */
export const ENDING: Readonly<Record<string, readonly string[]>> = {
  relay: ["--port", "not-a-port"],
  // Refused on SQLite's store, before git is asked anything (slice-033b).
  "records checkpoint": ["--subject", "slice-001 records: none"],
  // Refused for a slice there isn't, before git is asked anything (slice-048).
  "view conflicts": ["slice-404"],
};
