import { dirname } from "node:path";
import type { Project } from "ts-morph";

/** A file a codemod writes that isn't TypeScript (a package.json): its path, and its new text. */
interface FileWrite {
  readonly path: string;
  readonly text: string;
  /** Never: a write is no removal. */
  readonly removed?: never;
}

/** A file a codemod removes, its contents moved elsewhere (slice-254's lint configs): its path. */
interface FileRemoval {
  readonly path: FileWrite["path"];
  readonly removed: true;
}

/**
 * A codemod (slice-202): a change to the source, made by reading it as TypeScript rather than as
 * text, so a rename reaches every use and never a word that only looks like one. Each takes its
 * own arguments, as `--name value` pairs, and refuses ones it can't read.
 */
interface Codemod {
  /** What it's run by: `pnpm --dir tooling/codemods codemod <name>`. */
  readonly name: string;
  /** What it does, in a line. */
  readonly summary: string;
  /**
   * Makes its change in `project`, unsaved, from `argv`, its paths read from `workingFolder`, the
   * folder the command was run from (slice-208); and gives back what it would write to files that
   * aren't TypeScript, which a run writes only when it saves. What it leaves for a person to do (a
   * case it can't change safely) it says through `note`, a line each.
   */
  readonly run: (
    project: Project,
    argv: readonly string[],
    workingFolder: string,
    note: (line: string) => void,
  ) => readonly (FileWrite | FileRemoval)[];
}

/** Whether a run saves what it changed, or only says which files it would. */
type Saving = "write" | "dry-run";

/**
 * One run of a codemod: its arguments, whether it saves, the folder its paths start from, and where
 * its notes go, if anywhere: a test that doesn't read them leaves `note` out, and they're dropped.
 */
interface CodemodRun {
  readonly argv: readonly string[];
  readonly saving: Saving;
  readonly workingFolder: string;
  readonly note?: Parameters<Codemod["run"]>[3];
}

/** Where a run's notes go when nobody reads them. */
const dropNote = (): void => undefined;

/**
 * `codemod` run over `project` as `run` says: the files it changed, each by its path, saved only
 * when `run.saving` says to write.
 */
const runCodemod = (
  project: Project,
  codemod: Codemod,
  { argv, saving, workingFolder, note }: CodemodRun,
): readonly string[] => {
  const writes = codemod.run(project, argv, workingFolder, note ?? dropNote);
  const changed = [
    ...project
      .getSourceFiles()
      .filter((file) => !file.isSaved())
      .map((file) => file.getFilePath()),
    ...writes.map(({ path }) => path),
  ];
  if (saving === "write") {
    project.saveSync();
    for (const write of writes) {
      if (write.removed === true) {
        project.getFileSystem().deleteSync(write.path);
      } else {
        project.getFileSystem().mkdirSync(dirname(write.path));
        project.getFileSystem().writeFileSync(write.path, write.text);
      }
    }
  }
  return changed;
};

export type { Codemod, CodemodRun, FileRemoval, FileWrite, Saving };
export { runCodemod };
