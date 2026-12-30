import type { RepoPath } from "dalbo-limits";
import type { SourceFile } from "ts-morph";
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
import { askedWrongly } from "./askedWrongly.ts";
import { saved } from "./saved.ts";
import { unreadableIn } from "./unreadable.ts";

/** One run of a codemod: what's asked is looked at whole before anything's changed, and every file before the first is saved (slice-064a, Design 4). */

/** Each file once, in the order first changed, with how many places. */
const changedIn = (places: Swept["places"]): CodemodReport["changed"] =>
  [...Map.groupBy(places, (file) => file)].map(([file, each]) => ({
    file,
    places: placeCountSchema.parse(each.length),
  }));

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

export const runCodemod: RunCodemod = async (asked, saving, around) => {
  const kept = codemodsFileAt(around.root);
  if (kept.kind === "unusable") {
    return askedWrongly(kept.why);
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
