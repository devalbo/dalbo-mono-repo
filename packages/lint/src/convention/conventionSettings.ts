import { type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { type JsonRead, type Ports, readJson, repoPathSchema } from "dalbo-limits";
import {
  type Conventions,
  CONVENTIONS_FILE,
  CONVENTIONS_UNSET,
  conventionsSchema,
  type ConventionPart,
  conventionPartSchema,
  type NotJudged,
  type PackageTask,
  type PartsJudged,
} from "./conventions.contract.ts";

/** What a repo says of itself in config-conventions.json, and what a run says it did and didn't judge by it. */

const FILE = repoPathSchema.parse(CONVENTIONS_FILE);

/** The repo's own file; without one, the shared file everybody has at the root; and without that, what to write. */
export const conventionsAt = (readText: Ports["readText"]): JsonRead<Conventions> => {
  if (readText(FILE) !== null) return readJson(readText, FILE, conventionsSchema);
  const unset = conventionsSchema.parse(CONVENTIONS_UNSET);
  const [base] = unset.tsconfigs;
  return readText(repoPathSchema.parse(base)) === null
    ? {
        kind: "unusable",
        why: shownWords(
          `neither ${CONVENTIONS_FILE} nor ${String(base)} is at the root: write ${CONVENTIONS_FILE}, its "tsconfigs" naming what the packages extend, and "include", "sharedTasks", "tests" and "testFilesEnd" as null or []`,
        ),
      }
    : { kind: "read", value: unset };
};

const hasSaid = (
  part: ConventionPart,
  { namedFolders, sharedTasks, tests, testFilesEnd }: Conventions,
) => {
  if (part === "tsconfigs") return true;
  if (part === "names") return namedFolders.length > 0;
  return part === "tasks" ? sharedTasks.length > 0 : tests.length > 0 || testFilesEnd !== null;
};

export const partsJudged: PartsJudged = (conventions) =>
  conventionPartSchema.options.filter((part) => hasSaid(part, conventions));

const isUnder = (folder: FilePath, { folder: above }: NotJudged) =>
  folder === above || folder.startsWith(`${above}/`);

/** The packages judged. */
export const judgedOf = (
  folders: readonly FilePath[],
  { notJudged }: Conventions,
): readonly FilePath[] =>
  folders.filter((folder) => !notJudged.some((each) => isUnder(folder, each)));

/** What of the settings does nothing: a folder left out that's no package's, and a task listed that no package has. */
export const settingsForNothing = (
  folders: readonly FilePath[],
  { notJudged, sharedTasks }: Conventions,
  tasks: readonly PackageTask[],
): readonly ShownWords[] => [
  ...notJudged
    .filter((each) => !folders.some((folder) => isUnder(folder, each)))
    .map(({ folder }) =>
      shownWords(`✗ ${CONVENTIONS_FILE}: notJudged has ${folder}, and no package is there`),
    ),
  ...sharedTasks
    .filter(
      ({ task }) => !tasks.some((each) => each.task === task && folders.includes(each.folder)),
    )
    .map(({ task }) =>
      shownWords(`✗ ${CONVENTIONS_FILE}: sharedTasks has ${task}, and no package has that task`),
    ),
];

/** What wasn't judged, for every run to say. */
export const notJudgedNotes = (conventions: Conventions): readonly ShownWords[] => {
  const judged = partsJudged(conventions);
  return [
    ...conventions.notJudged.map(({ folder, why }) =>
      shownWords(`  not judged: ${filePathSchema.parse(folder)}: ${why}`),
    ),
    ...conventionPartSchema.options
      .filter((part) => !judged.includes(part))
      .map((part) => shownWords(`  ${part}: nothing said in ${CONVENTIONS_FILE}, not judged`)),
  ];
};
