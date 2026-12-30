import {
  counted,
  countsOf,
  type Inferred,
  type JudgedReport,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import { z } from "zod";
import type { FilePath } from "dalbo-facts";
import { allowedAt, type Judged, judged, type ListRead } from "./allowed.ts";
import { readOf } from "./files.ts";
import { type Match, matchesIn, shown } from "./matches.ts";
import { type FileRead, type ReadFile, said, type ScanPorts, unread } from "./ports.ts";

/**
 * The secrets scan, `scrubCheck --repo [--allowed <list>]` (slice-024, Designs 1 to 3): every file git
 * has or would add, but the archives, stopping on each match no row of the list allows.
 */

const fileCountSchema = counted("files the scan listed", z.number().int().nonnegative());
type FileCount = Inferred<typeof fileCountSchema>;

/** The files git lists, read: those with text, and how many were empty or gone. */
interface FilesRead {
  readonly matches: readonly Match[];
  readonly read: FileCount;
  readonly empty: FileCount;
  readonly gone: FileCount;
}

/** A name git gave that isn't UTF-8 can't be looked for by it, so not finding it isn't its being gone. */
const misnamed = (path: FilePath): boolean => path.includes("\uFFFD");

/** Every file of `paths` read and matched, or the first that can't be read. */
const filesRead = async (
  ports: ScanPorts,
  paths: readonly FilePath[],
): Promise<FilesRead | FilePath> => {
  const files = await Promise.all(
    paths.map(async (path): Promise<{ path: FilePath; file: FileRead }> => {
      const text = await ports.read(path);
      return {
        path,
        file: text,
      };
    }),
  );
  const failed = files.find(
    ({ path, file }) => file.is === "failed" || (file.is === "gone" && misnamed(path)),
  );
  if (failed !== undefined) return failed.path;
  const texts = files.flatMap(({ path, file }) =>
    file.is === "read" ? [{ path, text: file.text }] : [],
  );
  const full = texts.filter(({ text }) => text !== "");
  const matches = await Promise.all(full.map(({ path, text }) => matchesIn(path, text)));
  return {
    matches: matches.flat(),
    read: full.length,
    empty: texts.length - full.length,
    gone: files.length - texts.length,
  };
};

/** How many files were read, and how many left out, by why. */
const countLines = ({ read, empty, gone }: FilesRead): readonly ShownWords[] => {
  const left = [
    ...(empty === 0 ? [] : [`${String(empty)} empty`]),
    ...(gone === 0 ? [] : [`${String(gone)} gone`]),
  ];
  const files = shownWords(`${String(read)} files read`);
  return left.length === 0 ? [files] : [files, shownWords(`left out: ${left.join(", ")}`)];
};

/** A heading with its lines under it, or nothing when there are none. */
const under = (heading: ShownWords, lines: readonly ShownWords[]): readonly ShownWords[] =>
  lines.length === 0 ? [] : [heading, ...lines];

const judgedLines = (
  { allowed, stopped, refused }: Judged,
  list: FilePath | null,
): readonly ShownWords[] => {
  const passed = shown(allowed).map((line) => shownWords(line));
  const stops = shown(stopped).map((line) => shownWords(line));
  const rows = refused.length === 1 ? "row" : "rows";
  return [
    ...under(shownWords(`allowed ${String(passed.length)}:`), passed),
    ...under(
      shownWords(`${String(refused.length)} ${rows} of ${list ?? ""} refused:`),
      refused.map((line) => shownWords(line)),
    ),
    shownWords(
      stops.length === 0 ? "nothing it would change" : `it would change ${String(stops.length)}:`,
    ),
    ...stops,
  ];
};

/** What's accepted: nothing, when no list is given. */
const listAt = (read: ReadFile, list: FilePath | null): Promise<ListRead> =>
  list === null ? Promise.resolve({ is: "read", rows: [] }) : allowedAt(read, list);

const notLooked = (why: ShownWords): JudgedReport => ({ ...unread(why), counts: [] });

/**
 * The scan over the repo, `list` the accepted matches' file, read only when it's given. Each match is counted by its kind in its file, allowed
 * or not, and never by what it matched (slice-023h).
 */
export const repoScan = async (ports: ScanPorts, list: FilePath | null): Promise<JudgedReport> => {
  const listed = await ports.listed();
  if (listed === null) return notLooked(shownWords("git couldn't list the repo's files"));
  const files = await filesRead(ports, readOf(listed));
  if (typeof files === "string") return notLooked(shownWords(`${files} can't be read`));
  if (files.read === 0) return notLooked(shownWords("no file to read, so nothing was looked at"));
  const allowed = await listAt(ports.read, list);
  if (allowed.is === "unusable") return notLooked(allowed.why);
  const verdict = judged(files.matches, allowed.rows);
  const passes = verdict.stopped.length === 0 && verdict.refused.length === 0;
  return {
    ...said([...countLines(files), ...judgedLines(verdict, list)], passes ? 0 : 1),
    counts: countsOf(
      files.matches.map(({ kind, file }) => ({ of: kind, in: file })),
      true,
    ),
  };
};
