import { countsOf, type FoundIn, type ShownWords, shownWords } from "dalbo-brands";
import {
  type CheckReport,
  failing,
  folderPathSchema,
  passing,
  type PortsAt,
  unable,
} from "dalbo-limits";
import { parseSync, type Program } from "oxc-parser";
import type { SourceFile } from "./closedSetLists.ts";

/** The words a check is given after its own file. */
export type Argv = Readonly<NodeJS.Process["argv"]>;

/** One thing wrong in a file: what it's counted as, and what's said of it. */
export interface Fault extends Pick<FoundIn, "of"> {
  readonly said: ShownWords;
}

/** A check over the syntax tree of some of a repo's files (slice-031h2, Design 7): it names what's wrong in each, and what to do. */
export interface SyntaxCheck {
  readonly name: ShownWords;
  readonly usage: ShownWords;
  /** Which of git's files it reads. */
  readonly reads: (path: SourceFile["path"]) => boolean;
  /** What's wrong in one, a line each. */
  readonly faultsIn: (program: Program, path: SourceFile["path"]) => readonly Fault[];
  readonly toDo: ShownWords;
}

const judgedIn = ({ faultsIn }: SyntaxCheck, { path, text }: SourceFile) => {
  const { program, errors } = parseSync(path, text);
  const read = errors.length === 0;
  const faults = read ? faultsIn(program, path) : [];
  const said = read
    ? faults.map((fault) => fault.said)
    : [shownWords("it couldn't be read as TypeScript")];
  return {
    read,
    found: faults.map(({ of }) => ({ of, in: path })),
    lines: said.map((words) => shownWords(`✗ ${path}: ${words}`)),
  };
};

/** What `check` makes of the files it reads. None fails: it judged nothing. */
const judgedOver = (check: SyntaxCheck, files: readonly SourceFile[]): CheckReport => {
  if (files.length === 0)
    return unable([shownWords(`✗ ${check.name}: no file to read: not judged`)]);
  const judged = files.map((file) => judgedIn(check, file));
  const faults = judged.flatMap(({ lines }) => lines);
  const said = [
    ...faults,
    shownWords(`${check.name} ✗: ${String(faults.length)} found: ${check.toDo}`),
  ];
  if (judged.some(({ read }) => !read)) return unable(said);
  return faults.length > 0
    ? failing(
        said,
        countsOf(
          judged.flatMap(({ found }) => found),
          false,
        ),
      )
    : passing(shownWords(`${check.name} ✓: ${String(files.length)} files`), []);
};

/** `check` over the repo at `argv`'s one word, or here. */
export const syntaxCheckRun = async (
  check: SyntaxCheck,
  argv: Argv,
  portsAt: PortsAt,
): Promise<CheckReport> => {
  if (argv.length > 1) return unable([check.usage]);
  const { readText, listPaths } = portsAt(folderPathSchema.parse(argv[0] ?? "."));
  const paths = await listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const files = paths
    .filter((path) => check.reads(path))
    .flatMap((path) => {
      const text = readText(path);
      return text === null ? [] : [{ path, text }];
    });
  return judgedOver(check, files);
};
