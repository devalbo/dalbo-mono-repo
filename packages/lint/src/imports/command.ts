import { checkExitSchema, type CheckExit, shownWords, type ShownWords } from "dalbo-brands";
import { VersionControlFailedError } from "dalbo-version-control";
import type { FileText, Ports, ReadText, RepoPath } from "dalbo-limits";
import type { Argv } from "#src/repo/syntaxCheck.ts";
import { byName } from "./byName.ts";
import type {
  ByName,
  InConflict,
  Settle,
  SettleRefusal,
  Written,
} from "./importsByName.contract.ts";
import { isReadable, settle } from "./settle.ts";

/** `pnpm imports:by-name [--settle]` (slice-051, Designs 1 and 5): every import out of its folder by its package's name for it. */

export const BY_NAME_USAGE = shownWords("usage: pnpm imports:by-name [--settle]");

/** A file a merge left in conflict: its three versions, or null where a side has none, as one that's gone. */
export interface Conflict {
  readonly file: RepoPath;
  readonly versions: InConflict | null;
}

export interface ByNamePorts {
  /** Every file version control has or would; null where it can't say. */
  readonly listPaths: Ports["listPaths"];
  readonly readText: ReadText;
  readonly writeText: (file: RepoPath, text: FileText) => void;
  /** The formatter over `files`, and why it couldn't. */
  readonly format: (files: readonly RepoPath[]) => ShownWords | null;
  /** `text` as the formatter has a file of that name; as it was where it couldn't. */
  readonly formatText: (file: RepoPath, text: FileText) => FileText;
  /** Each `.ts` file in conflict in a merge that's stopped; null where none is. */
  readonly conflicts: () => Promise<readonly Conflict[] | null>;
  readonly mergeFile: Parameters<Settle>[1];
  /** A file said to be settled. */
  readonly add: (file: RepoPath) => Promise<void>;
}

/** What's printed, and how it ends: 0; 1 with a conflict left; 2 where it couldn't. */
export interface ByNameRun {
  readonly exit: CheckExit;
  readonly lines: readonly ShownWords[];
}
const ended = (
  exit: Parameters<typeof checkExitSchema.parse>[0],
  ...lines: readonly ShownWords[]
): ByNameRun => ({ exit: checkExitSchema.parse(exit), lines });

const isRead = (path: RepoPath): boolean => /^packages\/.+\.m?ts$/u.test(path);

type Named = NonNullable<ReturnType<ByName>>;
interface FileNamed {
  readonly file: RepoPath;
  readonly named: Named | null;
}
const namedAt =
  ({ readText }: ByNamePorts) =>
  (file: RepoPath): readonly FileNamed[] => {
    const text = readText(file);
    return text === null ? [] : [{ file, named: byName(file, text) }];
  };

const saidOf = ({ imports, files, left }: Written): readonly ShownWords[] => [
  shownWords(`${String(imports)} imports written by name, in ${String(files)} files`),
  ...left.map((one) => shownWords(`  left: ${String(one.imports)} in ${one.file}, with no name`)),
];

/** Nothing is written where one can't be read: a file in conflict is such a one. */
const everyImport = async (ports: ByNamePorts): Promise<ByNameRun> => {
  const paths = await ports.listPaths();
  if (paths === null) return ended(2, shownWords("✗ git couldn't list the root's files"));
  const all = paths.filter((path) => isRead(path)).flatMap(namedAt(ports));
  const read = all.flatMap(({ file, named }) => (named === null ? [] : [{ file, ...named }]));
  if (read.length < all.length)
    return ended(
      2,
      shownWords("✗ nothing's written, as these can't be read as TypeScript:"),
      ...all.filter(({ named }) => named === null).map(({ file }) => shownWords(`  ${file}`)),
    );
  const changed = read.filter(({ written }) => written > 0);
  for (const { file, text } of changed) ports.writeText(file, text);
  const failed = changed.length === 0 ? null : ports.format(changed.map(({ file }) => file));
  const said = saidOf({
    imports: changed.reduce((so, { written }) => so + written, 0),
    files: changed.length,
    left: read.flatMap(({ file, left }) =>
      left.length > 0 ? [{ file, imports: left.length }] : [],
    ),
  });
  return failed === null
    ? ended(0, ...said)
    : ended(2, ...said, shownWords(`✗ written, and not formatted: ${failed}`));
};

/** Why nothing, or one file, is settled, by the contract's own word for it. */
const refused = (why: SettleRefusal, said: ShownWords) => shownWords(`${why}: ${said}`);

/** Git's marks with no name after them: it names the sides one way in a merge, and another by `merge-file`. */
const markedAlike = (text: FileText): ReturnType<FileText["replaceAll"]> =>
  text.replaceAll(/^(?<mark><{7}|\|{7}|>{7}) .*$/gmu, "$<mark>");

/** Whether nobody has changed it since the merge stopped: what git makes of the three as they were. Else what they've settled by hand would be written over. */
const isAsGitLeftIt = async (
  { readText, mergeFile }: ByNamePorts,
  file: RepoPath,
  { base, ours, theirs }: InConflict,
): Promise<boolean> => {
  const now = readText(file);
  const { text: left } = await mergeFile(ours.text, base.text, theirs.text);
  return now !== null && markedAlike(now) === markedAlike(left);
};

/** What came of one: settled, or why it's still somebody's to settle. */
const settling = async (
  ports: ByNamePorts,
  { file, versions }: Conflict,
): Promise<ShownWords | null> => {
  if (versions === null) return shownWords(`${file}: a side has no such file`);
  if (!isReadable(versions))
    return shownWords(
      `${file}: ${refused("DOESNT_PARSE", shownWords("a version of it can't be read, so it's as it was"))}`,
    );
  // Each formatted by the path it had, so that a line its new name made longer is laid out alike in all three.
  const { base, ours, theirs } = versions;
  const merged = await settle(versions, (mine, was, other) =>
    ports.mergeFile(
      ports.formatText(ours.path, mine),
      ports.formatText(base.path, was),
      ports.formatText(theirs.path, other),
    ),
  );
  const isUntouched = await isAsGitLeftIt(ports, file, versions);
  if (!isUntouched)
    return merged.is === "still-in-conflict" && ports.readText(file) === merged.text
      ? shownWords(`${file}: a real one, marked in it already`)
      : shownWords(
          `${file}: changed since the merge stopped, so it's let be: \`git add\` it once it's done`,
        );
  ports.writeText(file, merged.text);
  if (merged.is === "still-in-conflict") return shownWords(`${file}: a real one, marked in it`);
  await ports.add(file);
  return null;
};

/** Each settled after the one before: saying so writes, and two at once would each find the other's lock. */
const whatsLeft = async (
  ports: ByNamePorts,
  conflicts: readonly Conflict[],
): Promise<readonly ShownWords[]> => {
  const left: ShownWords[] = [];
  for (const one of conflicts) {
    const why = await settling(ports, one);
    if (why !== null) left.push(why);
  }
  return left;
};

const settled = async (ports: ByNamePorts): Promise<ByNameRun> => {
  const conflicts = await ports.conflicts();
  if (conflicts === null)
    return ended(
      2,
      shownWords(
        `✗ ${refused("NO_MERGE", shownWords("no merge is stopped here, so nothing's to settle"))}`,
      ),
    );
  const left = await whatsLeft(ports, conflicts);
  return ended(
    left.length > 0 ? 1 : 0,
    shownWords(
      `${String(conflicts.length - left.length)} settled, and ${String(left.length)} left to settle by hand`,
    ),
    ...left.map((why) => shownWords(`  ${why}`)),
  );
};

export const byNameRun = async (argv: Argv, ports: ByNamePorts): Promise<ByNameRun> => {
  const [asked, ...more] = argv;
  if (asked === undefined) return everyImport(ports);
  if (asked !== "--settle" || more.length > 0) return ended(2, BY_NAME_USAGE);
  try {
    return await settled(ports);
  } catch (error) {
    if (error instanceof VersionControlFailedError)
      return ended(2, shownWords(`✗ ${error.message}`));
    throw error;
  }
};
