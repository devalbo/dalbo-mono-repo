import type { FilePath } from "../../adapters/ports.ts";
import { type AllowedRow, allowedAt, type Judged, judged } from "./allowed.ts";
import { pathsIn } from "./files.ts";
import { type Match, matchesIn, shownByLine } from "./matches.ts";
import { type FileRead, said, type Scanned, type ScanPorts, unread } from "./ports.ts";

/**
 * The secrets scan, `scrubCheck --repo [--allowed <list>]` (slice-024, Designs 1 to 3): every file git
 * has or would add, but the archives, stopping on each match no row of the list allows.
 */

/** The files git lists, read: those with text, and how many were empty or gone. */
interface FilesRead {
  readonly matches: readonly Match[];
  readonly read: number;
  readonly empty: number;
  readonly gone: number;
}

/** A name git gave that isn't UTF-8 can't be looked for by it, so not finding it isn't its being gone. */
const misnamed = (path: FilePath): boolean => path.includes("\uFFFD");

/** Every file of `paths` read and matched, or the first that can't be read. */
const filesRead = async (
  ports: ScanPorts,
  paths: readonly FilePath[],
): Promise<FilesRead | FilePath> => {
  const files = await Promise.all(
    paths.map(async (path): Promise<{ path: FilePath; file: FileRead }> => ({
      path,
      file: await ports.read(path),
    })),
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
const countLine = ({ read, empty, gone }: FilesRead): string => {
  const left = [
    ...(empty === 0 ? [] : [`${String(empty)} empty`]),
    ...(gone === 0 ? [] : [`${String(gone)} gone`]),
  ];
  const files = `${String(read)} files read`;
  return left.length === 0 ? files : `${files}, left out: ${left.join(", ")}`;
};

/** A heading with its lines under it, or nothing when there are none. */
const under = (heading: string, lines: readonly string[]): readonly string[] =>
  lines.length === 0 ? [] : [heading, ...lines];

const judgedLines = (
  { allowed, stopped, refused }: Judged,
  list: FilePath | null,
): readonly string[] => {
  const passed = shownByLine(allowed);
  const stops = shownByLine(stopped);
  const rows = refused.length === 1 ? "row" : "rows";
  return [
    ...under(`${String(passed.length)} allowed by ${list ?? ""}:`, passed),
    ...under(`${String(refused.length)} ${rows} of ${list ?? ""} refused:`, refused),
    stops.length === 0 ? "nothing it would stop on" : `it stops on ${String(stops.length)}:`,
    ...stops,
  ];
};

/** The scan over the repo, `list` the accepted matches' file, read only when it's given. */
export const repoScan = async (ports: ScanPorts, list: FilePath | null): Promise<Scanned> => {
  const listed = await ports.gitList();
  if (listed === null) return unread("git couldn't list the repo's files");
  const files = await filesRead(ports, pathsIn(listed));
  if (typeof files === "string") return unread(`${files} can't be read`);
  if (files.read === 0) return unread("no file to read, so nothing was looked at");
  let rows: readonly AllowedRow[] = [];
  if (list !== null) {
    const allowed = await allowedAt(ports.read, list);
    if (allowed.is === "unusable") return unread(allowed.why);
    ({ rows } = allowed);
  }
  const verdict = judged(files.matches, rows);
  const passes = verdict.stopped.length === 0 && verdict.refused.length === 0;
  return said([countLine(files), ...judgedLines(verdict, list)], passes ? 0 : 1);
};
