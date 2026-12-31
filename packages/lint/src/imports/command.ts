import { checkExitSchema, type CheckExit, shownWords, type ShownWords } from "dalbo-brands";
import type { Answer, Failed } from "dalbo-version-control";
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
  readonly conflicts: () => Promise<Answer<readonly Conflict[] | null>>;
  readonly mergeFile: Parameters<Settle>[1];
  /** A file said to be settled. */
  readonly add: (file: RepoPath) => Promise<Answer<null>>;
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
): Promise<Answer<boolean>> => {
  const now = readText(file);
  const left = await mergeFile(ours.text, base.text, theirs.text);
  if (left.is === "failed") return left;
  const isSame = now !== null && markedAlike(now) === markedAlike(left.answer.text);
  return { is: "answered", answer: isSame };
};

/** One that can be: its three versions merged, each formatted by the path it had, so that a line its new name made longer is laid out alike in all three. */
const mergedOf = (
  ports: ByNamePorts,
  versions: InConflict,
): ReturnType<ByNamePorts["mergeFile"]> => {
  const { base, ours, theirs } = versions;
  return settle(versions, (mine, was, other) =>
    ports.mergeFile(
      ports.formatText(ours.path, mine),
      ports.formatText(base.path, was),
      ports.formatText(theirs.path, other),
    ),
  );
};

/** What came of one: settled, null, or why it's still somebody's to settle. */
type Settled = Answer<ShownWords | null>;
const leftBy = (file: RepoPath, why: Parameters<typeof shownWords>[0]): Settled => ({
  is: "answered",
  answer: shownWords(`${file}: ${why}`),
});
const touchedSince = (file: RepoPath, isMarked: boolean): Settled =>
  leftBy(
    file,
    isMarked
      ? "a real one, marked in it already"
      : "changed since the merge stopped, so it's let be: `git add` it once it's done",
  );
const settling = async (ports: ByNamePorts, { file, versions }: Conflict): Promise<Settled> => {
  if (versions === null) return leftBy(file, "a side has no such file");
  if (!isReadable(versions)) {
    const why = shownWords("a version of it can't be read, so it's as it was");
    return leftBy(file, refused("DOESNT_PARSE", why));
  }
  const merged = await mergedOf(ports, versions);
  if (merged.is === "failed") return merged;
  const isUntouched = await isAsGitLeftIt(ports, file, versions);
  if (isUntouched.is === "failed") return isUntouched;
  const { is, text } = merged.answer;
  const isReal = is === "still-in-conflict";
  if (!isUntouched.answer) return touchedSince(file, isReal && ports.readText(file) === text);
  ports.writeText(file, text);
  return isReal ? leftBy(file, "a real one, marked in it") : ports.add(file);
};

/** Each settled after the one before: saying so writes, and two at once would each find the other's lock. The first that git fails at stops the rest. */
const whatsLeft = async (
  ports: ByNamePorts,
  conflicts: readonly Conflict[],
): Promise<Answer<readonly ShownWords[]>> => {
  const left: ShownWords[] = [];
  for (const one of conflicts) {
    const why = await settling(ports, one);
    if (why.is === "failed") return why;
    if (why.answer !== null) left.push(why.answer);
  }
  return { is: "answered", answer: left };
};

const unasked = ({ said }: Failed): ByNameRun => ended(2, shownWords(`✗ ${said}`));

const settled = async (ports: ByNamePorts): Promise<ByNameRun> => {
  const conflicts = await ports.conflicts();
  if (conflicts.is === "failed") return unasked(conflicts);
  if (conflicts.answer === null)
    return ended(
      2,
      shownWords(
        `✗ ${refused("NO_MERGE", shownWords("no merge is stopped here, so nothing's to settle"))}`,
      ),
    );
  const left = await whatsLeft(ports, conflicts.answer);
  if (left.is === "failed") return unasked(left);
  return ended(
    left.answer.length > 0 ? 1 : 0,
    shownWords(
      `${String(conflicts.answer.length - left.answer.length)} settled, and ${String(left.answer.length)} left to settle by hand`,
    ),
    ...left.answer.map((why) => shownWords(`  ${why}`)),
  );
};

export const byNameRun = async (argv: Argv, ports: ByNamePorts): Promise<ByNameRun> => {
  const [asked, ...more] = argv;
  if (asked === undefined) return everyImport(ports);
  if (asked !== "--settle" || more.length > 0) return ended(2, BY_NAME_USAGE);
  const run = await settled(ports);
  return run;
};
