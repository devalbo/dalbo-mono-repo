import { nonEmptyFreeText } from "dalbo-brands";
import type { RepoPath } from "dalbo-limits";
import type { Project, SourceFile } from "ts-morph";
import {
  type CodemodAround,
  type CodemodAsked,
  type CodemodRefused,
  type CodemodReport,
  placeCountSchema,
  type RunCodemod,
} from "#src/codemod.contract.ts";
import type { Swept } from "#src/sweeps/sweep.ts";
import { sweepOf } from "#src/sweeps/sweepOf.ts";
import { codemodsFileAt } from "#src/workspace/codemodsFile.ts";
import { isUnder, pathOf, projectAt } from "#src/workspace/project.ts";

/** One run of a codemod: what's asked is looked at whole before anything's changed, and every file before the first is saved (slice-064a, Design 4). */

const becauseSchema = nonEmptyFreeText("what couldn't be read");

/** Each file once, in the order first changed, with how many places. */
const changedIn = (places: Swept["places"]): CodemodReport["changed"] =>
  [...Map.groupBy(places, (file) => file)].map(([file, each]) => ({
    file,
    places: placeCountSchema.parse(each.length),
  }));

/** Files with syntax that can't be read. */
const unreadableIn = (project: Project): readonly SourceFile[] => {
  const program = project.getProgram();
  return project
    .getSourceFiles()
    .filter((file) => program.getSyntacticDiagnostics(file).length > 0);
};

const refusalFor = (
  under: CodemodAsked["under"],
  paths: readonly RepoPath[],
  unreadable: readonly RepoPath[],
): CodemodRefused | null => {
  const none = under.find((folder) => !paths.some((path) => isUnder(path, folder)));
  if (none !== undefined) return { refused: "no-source", under: none };
  return unreadable.length === 0 ? null : { refused: "unreadable", files: unreadable };
};

/** What's asked, looked at whole: the project and the files it may change, or why not. */
const readFor = (asked: CodemodAsked, root: CodemodAround["root"]) => {
  const project = projectAt(root);
  const all = project.getSourceFiles();
  const pathAt = (file: Pick<SourceFile, "getFilePath">): RepoPath => pathOf(root, file);
  const refused = refusalFor(
    asked.under,
    all.map((file) => pathAt(file)),
    unreadableIn(project).map((file) => pathAt(file)),
  );
  const files = all.filter((file) => asked.under.some((folder) => isUnder(pathAt(file), folder)));
  return { project, refused, files, pathOf: pathAt };
};

/** Saves what's changed and has it formatted, where git has every file as it was; or says which it hasn't. */
const saved = async (
  project: Project,
  files: readonly RepoPath[],
  { notCommitted, format }: CodemodAround,
): Promise<CodemodRefused | null> => {
  const uncommitted = await notCommitted(files);
  if (uncommitted.length > 0) return { refused: "not-committed", files: uncommitted };
  await project.save();
  await format(files);
  return null;
};

export const runCodemod: RunCodemod = async (asked, saving, around) => {
  const kept = codemodsFileAt(around.root);
  if (kept.kind === "unusable") {
    return { refused: "asked-wrongly", because: becauseSchema.parse(kept.why) };
  }
  const { project, refused, ...read } = readFor(asked, around.root);
  if (refused !== null) return refused;
  const { places, ...swept } = sweepOf(asked)({ ...read, kept: kept.value });
  const report: CodemodReport = { asked, saving, changed: changedIn(places), ...swept };
  const paths = report.changed.map(({ file }) => file);
  if (saving === "only-says" || paths.length === 0) return report;
  const unsaved = await saved(project, paths, around);
  return unsaved ?? report;
};
